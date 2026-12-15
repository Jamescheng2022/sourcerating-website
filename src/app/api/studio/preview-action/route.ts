import { NextResponse } from "next/server";
import { applyTransition, isPreviewTokenStale } from "@/lib/studio/core";
import { loadJob, saveJob } from "@/lib/studio/store";
import { verifyPreviewTokenNow } from "@/lib/studio/token";
import { studioEnabled } from "@/lib/studio/availability";

const HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
};

const g = globalThis as typeof globalThis & { __studioPreviewHits?: Map<string, { count: number; resetAt: number }> };
const hits = g.__studioPreviewHits ?? new Map<string, { count: number; resetAt: number }>();
g.__studioPreviewHits = hits;

const RATE_MAP_LIMIT = 5000;

function rateLimited(request: Request): boolean {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  // Prune expired entries and hard-cap the map so it cannot grow unbounded.
  for (const [key, value] of hits) if (value.resetAt <= now) hits.delete(key);
  if (hits.size > RATE_MAP_LIMIT) {
    const target = hits.size - RATE_MAP_LIMIT;
    let removed = 0;
    for (const key of hits.keys()) {
      hits.delete(key);
      if (++removed >= target) break;
    }
  }
  const entry = hits.get(ip);
  if (!entry || entry.resetAt <= now) {
    hits.set(ip, { count: 1, resetAt: now + 10 * 60 * 1000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 10;
}

export async function POST(request: Request) {
  if (!studioEnabled()) {
    return NextResponse.json({ error: "Studio is not available in this deployment." }, { status: 503, headers: HEADERS });
  }
  if (rateLimited(request)) {
    return NextResponse.json({ error: "Too many requests. Please wait a few minutes." }, { status: 429, headers: HEADERS });
  }
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body.token !== "string" || typeof body.action !== "string") {
    return NextResponse.json({ error: "token and action are required." }, { status: 400, headers: HEADERS });
  }
  const secret = process.env.STUDIO_PREVIEW_SECRET || (process.env.NODE_ENV !== "production" ? "studio-local-dev-secret-change-me" : "");
  if (!secret) return NextResponse.json({ error: "Preview links are not configured." }, { status: 503, headers: HEADERS });
  const verified = verifyPreviewTokenNow(body.token, secret);
  if (!verified) return NextResponse.json({ error: "This preview link is invalid or has expired." }, { status: 401, headers: HEADERS });
  const job = await loadJob(verified.jobId);
  if (!job) return NextResponse.json({ error: "Preview not found." }, { status: 404, headers: HEADERS });
  if (isPreviewTokenStale(job, verified)) {
    return NextResponse.json({ error: "This preview link has been superseded or revoked." }, { status: 401, headers: HEADERS });
  }

  const action = body.action === "approve" ? "customer-approve" : body.action === "request-revision" ? "customer-revision" : null;
  if (!action) return NextResponse.json({ error: "Unknown action." }, { status: 400, headers: HEADERS });
  const note = typeof body.note === "string" ? body.note.slice(0, 1000) : undefined;
  const result = applyTransition(job, action, { nowIso: new Date().toISOString(), actor: "customer", note });
  if (result.error) return NextResponse.json({ error: result.error }, { status: 409, headers: HEADERS });
  await saveJob(result.job);
  return NextResponse.json({ ok: true, applied: result.applied, status: result.job.status, revision: result.job.revision }, { headers: HEADERS });
}
