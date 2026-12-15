import { NextResponse } from "next/server";
import { applyTransition } from "@/lib/studio/core";
import { loadJob, saveJob } from "@/lib/studio/store";
import { verifyPreviewTokenNow } from "@/lib/studio/token";

const g = globalThis as typeof globalThis & { __studioPreviewHits?: Map<string, { count: number; resetAt: number }> };
const hits = g.__studioPreviewHits ?? new Map<string, { count: number; resetAt: number }>();
g.__studioPreviewHits = hits;

function rateLimited(request: Request): boolean {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || entry.resetAt <= now) {
    hits.set(ip, { count: 1, resetAt: now + 10 * 60 * 1000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 10;
}

export async function POST(request: Request) {
  if (rateLimited(request)) {
    return NextResponse.json({ error: "Too many requests. Please wait a few minutes." }, { status: 429 });
  }
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body.token !== "string" || typeof body.action !== "string") {
    return NextResponse.json({ error: "token and action are required." }, { status: 400 });
  }
  const secret = process.env.STUDIO_PREVIEW_SECRET || (process.env.NODE_ENV !== "production" ? "studio-local-dev-secret-change-me" : "");
  if (!secret) return NextResponse.json({ error: "Preview links are not configured." }, { status: 503 });
  const verified = verifyPreviewTokenNow(body.token, secret);
  if (!verified) return NextResponse.json({ error: "This preview link is invalid or has expired." }, { status: 401 });
  const job = await loadJob(verified.jobId);
  if (!job) return NextResponse.json({ error: "Preview not found." }, { status: 404 });
  if (job.previewRevokedAt || verified.revision !== job.revision) {
    return NextResponse.json({ error: "This preview link has been superseded or revoked." }, { status: 401 });
  }

  const action = body.action === "approve" ? "customer-approve" : body.action === "request-revision" ? "customer-revision" : null;
  if (!action) return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  const note = typeof body.note === "string" ? body.note.slice(0, 1000) : undefined;
  const result = applyTransition(job, action, { nowIso: new Date().toISOString(), actor: "customer", note });
  if (result.error) return NextResponse.json({ error: result.error }, { status: 409 });
  await saveJob(result.job);
  return NextResponse.json({ ok: true, applied: result.applied, status: result.job.status, revision: result.job.revision });
}
