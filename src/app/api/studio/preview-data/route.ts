import { NextResponse } from "next/server";
import { loadJob } from "@/lib/studio/store";
import { verifyPreviewTokenNow } from "@/lib/studio/token";
import { isPreviewTokenStale } from "@/lib/studio/core";
import { studioEnabled } from "@/lib/studio/availability";

const HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
};

export async function GET(request: Request) {
  if (!studioEnabled()) {
    return NextResponse.json({ error: "Studio is not available in this deployment." }, { status: 503, headers: HEADERS });
  }
  const url = new URL(request.url);
  const secret = process.env.STUDIO_PREVIEW_SECRET || (process.env.NODE_ENV !== "production" ? "studio-local-dev-secret-change-me" : "");
  if (!secret) return NextResponse.json({ error: "Not configured." }, { status: 503, headers: HEADERS });
  const verified = verifyPreviewTokenNow(url.searchParams.get("token") || "", secret);
  if (!verified) return NextResponse.json({ error: "Invalid or expired preview link." }, { status: 401, headers: HEADERS });
  const job = await loadJob(verified.jobId);
  if (!job) return NextResponse.json({ error: "Preview not found." }, { status: 404, headers: HEADERS });
  if (isPreviewTokenStale(job, verified)) {
    return NextResponse.json({ error: "This preview link has been superseded or revoked." }, { status: 401, headers: HEADERS });
  }
  const { audit: _a, outbox: _o, messageId: _m, submitterEmail: _e, ...pub } = job;
  return NextResponse.json({ job: pub }, { headers: HEADERS });
}
