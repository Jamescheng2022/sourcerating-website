import { NextResponse } from "next/server";
import { applyTransition, type JobAction } from "@/lib/studio/core";
import { appendOutboxLog, loadJob, saveJob } from "@/lib/studio/store";
import { createPreviewToken } from "@/lib/studio/token";
import { buildDeliveryEmail, isLocale } from "@/lib/studio/i18n";
import { ADMIN_SECURITY_HEADERS, adminDeniedBody, checkAdminRequest, isValidJobId } from "@/lib/studio/admin-auth";

async function attemptResend(outbox: { id: string; to: string; subject: string; body: string }): Promise<{ ok: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.STUDIO_FROM_EMAIL;
  if (!apiKey || !from) return { ok: false, error: "Sender not configured (STUDIO_FROM_EMAIL / RESEND_API_KEY)." };
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        // Same key as the durable Worker outbox: a retry of the same revision
        // is deduplicated by the provider instead of sending twice.
        "Idempotency-Key": outbox.id,
      },
      body: JSON.stringify({ from, to: [outbox.to], subject: outbox.subject, text: outbox.body }),
    });
    return res.ok ? { ok: true } : { ok: false, error: `Resend responded ${res.status}.` };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "send failed" };
  }
}

export async function POST(request: Request) {
  const state = checkAdminRequest(request);
  if (state !== "ok") {
    const { status, error } = adminDeniedBody(state);
    return NextResponse.json({ error }, { status, headers: ADMIN_SECURITY_HEADERS });
  }
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || !isValidJobId(body.jobId) || typeof body.action !== "string") {
    return NextResponse.json({ error: "A valid jobId and an action are required." }, { status: 400, headers: ADMIN_SECURITY_HEADERS });
  }
  const job = await loadJob(body.jobId);
  if (!job) return NextResponse.json({ error: "Job not found." }, { status: 404, headers: ADMIN_SECURITY_HEADERS });

  const action = body.action as JobAction;
  const validAdmin: JobAction[] = ["approve", "reject", "regenerate", "deliver", "retry-email", "revoke-preview"];
  // (revoke-preview invalidates all outstanding customer links for the job)
  if (!validAdmin.includes(action)) {
    return NextResponse.json({ error: "Unknown admin action." }, { status: 400, headers: ADMIN_SECURITY_HEADERS });
  }
  const note = typeof body.note === "string" ? body.note.slice(0, 500) : undefined;
  const nowIso = new Date().toISOString();
  const mailMode = process.env.STUDIO_MAIL_MODE === "resend" ? "resend" as const : process.env.STUDIO_MAIL_MODE === "none" ? "none" as const : "sandbox" as const;

  const host = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() || request.headers.get("host") || "localhost:3000";
  const proto = request.headers.get("x-forwarded-proto") || (host.includes("localhost") ? "http" : "https");
  const secret = process.env.STUDIO_PREVIEW_SECRET || (process.env.NODE_ENV !== "production" ? "studio-local-dev-secret-change-me" : "");
  const link = secret
    ? `${proto}://${host}/studio/preview/${createPreviewToken(job.id, secret, new Date(job.previewExpiresAt).getTime(), job.revision)}`
    : "";
  const langCode = isLocale(job.facts.language) ? job.facts.language : "en";
  const email = buildDeliveryEmail(langCode, job.renderModel.companyName, job.revision, link, job.previewExpiresAt);

  const result = applyTransition(job, action, { nowIso, actor: "admin", note, previewLink: link, mailMode, subject: email.subject, body: email.body });
  if (result.error) {
    return NextResponse.json({ error: result.error }, { status: 409, headers: ADMIN_SECURITY_HEADERS });
  }
  let updated = result.job;
  let outbox = result.outbox;
  if (outbox && (action === "deliver" || action === "retry-email") && mailMode === "resend") {
    const sent = await attemptResend(outbox);
    // Exactly one attempt increment per delivery attempt, in one place.
    outbox = { ...outbox, status: sent.ok ? "sent" : "failed", attempts: outbox.attempts + 1, updatedAt: new Date().toISOString(), error: sent.error };
    updated = { ...updated, outbox };
  }
  await saveJob(updated);
  if (outbox) await appendOutboxLog({ at: nowIso, jobId: job.id, revision: updated.revision, ...outbox }).catch(() => undefined);

  console.log(JSON.stringify({ level: "info", event: "studio_admin_action", jobId: job.id, action, applied: result.applied, status: updated.status, revision: updated.revision }));
  return NextResponse.json({ ok: true, applied: result.applied, status: updated.status, revision: updated.revision, outbox: outbox ?? updated.outbox ?? null }, { headers: ADMIN_SECURITY_HEADERS });
}
