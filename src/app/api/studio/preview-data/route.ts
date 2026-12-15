import { NextResponse } from "next/server";
import { loadJob } from "@/lib/studio/store";
import { verifyPreviewTokenNow } from "@/lib/studio/token";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const secret = process.env.STUDIO_PREVIEW_SECRET || (process.env.NODE_ENV !== "production" ? "studio-local-dev-secret-change-me" : "");
  if (!secret) return NextResponse.json({ error: "Not configured." }, { status: 503 });
  const verified = verifyPreviewTokenNow(url.searchParams.get("token") || "", secret);
  if (!verified) return NextResponse.json({ error: "Invalid or expired preview link." }, { status: 401 });
  const job = await loadJob(verified.jobId);
  if (!job) return NextResponse.json({ error: "Preview not found." }, { status: 404 });
  if (job.previewRevokedAt || verified.revision !== job.revision) {
    return NextResponse.json({ error: "This preview link has been superseded or revoked." }, { status: 401 });
  }
  const { audit: _a, outbox: _o, messageId: _m, submitterEmail: _e, ...pub } = job;
  return NextResponse.json({ job: pub });
}
