import { NextResponse } from "next/server";
import { getTemplate, messageToJob, type AttachmentInput } from "@/lib/studio/core";
import { findJobByMessageId, safeFileName, saveJob, saveJobFile, studioEnabled } from "@/lib/studio/store";
import { isLocale } from "@/lib/studio/i18n";
import { isValidEmail } from "@/lib/request-guard";

// Studio intake (form path of the email-driven pipeline).
// Kill switch: STUDIO_ENABLED=false pauses intake immediately.
// Files are never executed or rendered; they are validated and quarantined
// by the deterministic core. Attachment bytes are not persisted by this MVP
// route - only validated metadata is stored with the job (see docs/studio).

const MAX_BODY_BYTES = 26 * 1024 * 1024;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 6;

const g = globalThis as typeof globalThis & { __studioIntakeHits?: Map<string, { count: number; resetAt: number }> };
const hits = g.__studioIntakeHits ?? new Map<string, { count: number; resetAt: number }>();
g.__studioIntakeHits = hits;

function rateLimited(request: Request): boolean {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || entry.resetAt <= now) {
    hits.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_MAX;
}

function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    const o = new URL(origin);
    const host = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() || request.headers.get("host") || new URL(request.url).host;
    return o.host === host;
  } catch {
    return false;
  }
}

function clean(value: unknown, max = 2000): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function POST(request: Request) {
  if (!studioEnabled()) {
    return NextResponse.json({ error: "Studio intake is temporarily paused. Please try again later." }, { status: 503 });
  }
  const declaredHeader = request.headers.get("content-length");
  if (declaredHeader === null) {
    // Chunked/undeclared bodies would be buffered before the cumulative cap
    // could be enforced. Fail closed (same rule as the Worker).
    return NextResponse.json({ error: "Content-Length is required for submissions (max 25 MB)." }, { status: 411 });
  }
  const contentLength = Number(declaredHeader);
  if (!Number.isFinite(contentLength) || contentLength < 0) {
    return NextResponse.json({ error: "Invalid submission." }, { status: 400 });
  }
  if (contentLength > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "The submission is too large (max 25 MB)." }, { status: 413 });
  }
  if (!sameOrigin(request)) {
    return NextResponse.json({ error: "This form must be submitted from Source Rating." }, { status: 403 });
  }
  if (rateLimited(request)) {
    return NextResponse.json({ error: "Too many requests. Please wait a few minutes and try again." }, { status: 429 });
  }

  const fields: Record<string, string> = {};
  const attachments: AttachmentInput[] = [];
  const rawFiles: { name: string; bytes: Uint8Array }[] = [];
  let honeypot = "";

  const contentType = request.headers.get("content-type") || "";
  try {
    if (contentType.includes("multipart/form-data")) {
      const form = await request.formData();
      let totalFileBytes = 0;
      for (const [key, value] of form.entries()) {
        if (key === "files") {
          if (value instanceof File && value.size > 0) {
            totalFileBytes += value.size;
            if (totalFileBytes > 25 * 1024 * 1024) {
              return NextResponse.json({ error: "The submission is too large (max 25 MB)." }, { status: 413 });
            }
            const bytes = new Uint8Array(await value.arrayBuffer());
            // 160 bytes is enough for the magic-prefix checks; Office packages
            // are validated from the full bytes, never from this prefix.
            const headHex = [...bytes.slice(0, 160)].map((b) => b.toString(16).padStart(2, "0")).join("");
            attachments.push({ name: value.name.slice(0, 200), sizeBytes: value.size, headHex, bytes });
            rawFiles.push({ name: value.name.slice(0, 200), bytes });
          }
        } else if (typeof value === "string") {
          fields[key] = value;
        }
      }
      honeypot = fields.fax_number || "";
    } else {
      const body = await request.json().catch(() => null);
      if (!body || typeof body !== "object") throw new Error("bad body");
      for (const [key, value] of Object.entries(body as Record<string, unknown>)) {
        if (typeof value === "string") fields[key] = value;
      }
      honeypot = fields.fax_number || "";
    }
  } catch {
    return NextResponse.json({ error: "Invalid submission." }, { status: 400 });
  }

  if (honeypot.trim().length > 0) {
    return NextResponse.json({ error: "Invalid submission." }, { status: 400 });
  }

  const company = clean(fields.company, 160);
  const email = clean(fields.email, 160);
  const phone = clean(fields.phone, 60);
  const template = getTemplate(clean(fields.template, 80)) || getTemplate("engineering-testing")!;
  const language = fields.language && isLocale(fields.language) ? fields.language : "en";
  const productsText = clean(fields.products, 2000);
  const servicesText = clean(fields.services, 2000);
  const about = clean(fields.about, 3000);
  const consent = fields.consent === "true";

  if (!consent) {
    return NextResponse.json({ error: "Please confirm consent so we may prepare your preview." }, { status: 400 });
  }
  if (!company || !isValidEmail(email) || !productsText) {
    return NextResponse.json({ error: "Company name, a valid work email and at least one product are required." }, { status: 400 });
  }

  const bodyText = [
    `Company: ${company}`,
    `Email: ${email}`,
    phone ? `Phone: ${phone}` : "",
    `Language: ${language}`,
    "Products:",
    ...productsText.split(/\r?\n/).map((s) => `- ${s.trim()}`).filter((s) => s !== "-"),
    servicesText ? "Services:" : "",
    ...servicesText.split(/\r?\n/).map((s) => `- ${s.trim()}`).filter((s) => s !== "-"),
    about ? `About: ${about}` : "",
  ].filter(Boolean).join("\n");

  const nowIso = new Date().toISOString();
  const submissionId = clean(fields.submission_id, 80).replace(/[^a-zA-Z0-9-]/g, "");
  const messageId = submissionId ? `form-${submissionId}` : `form-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  if (submissionId) {
    const existing = await findJobByMessageId(messageId).catch(() => null);
    if (existing) {
      return NextResponse.json({ ok: true, duplicate: true, jobId: existing.id, status: existing.status, message: "Request already received." });
    }
  }
  const job = messageToJob(
    {
      messageId,
      from: email,
      subject: `Studio request: ${company}`,
      bodyText,
      attachments,
    },
    template,
    { nowIso, source: "form", consent: true },
  );

  await saveJob(job).catch(() => undefined);
  // Persist only validated/accepted file bytes into private per-job storage.
  for (const acceptedName of job.acceptedAttachments) {
    const raw = rawFiles.find((f) => safeFileName(f.name) === safeFileName(acceptedName));
    if (raw) await saveJobFile(job.id, raw.name, raw.bytes).catch(() => undefined);
  }

  console.log(JSON.stringify({
    level: "info",
    event: "studio_intake_received",
    jobId: job.id,
    template: job.templateSlug,
    status: job.status,
    acceptedFiles: job.acceptedAttachments.length,
    quarantinedFiles: job.quarantinedAttachments.length,
  }));

  return NextResponse.json({
    ok: true,
    jobId: job.id,
    status: job.status,
    message:
      job.status === "awaiting-approval"
        ? "Request received. A reviewer will check the details you supplied before your private preview is prepared."
        : "Request received. Your private preview will be prepared and sent to your email after review.",
    quarantinedFiles: job.quarantinedAttachments.map((q) => q.name),
  });
}
