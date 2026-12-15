import { NextResponse } from "next/server";
import { loadJob, readJobFile, safeFileName } from "@/lib/studio/store";
import { verifyPreviewTokenNow } from "@/lib/studio/token";

const TYPES: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  pdf: "application/pdf",
  txt: "text/plain; charset=utf-8",
  csv: "text/csv; charset=utf-8",
};

export async function GET(request: Request) {
  const url = new URL(request.url);
  const token = url.searchParams.get("token") || "";
  const name = url.searchParams.get("name") || "";
  const secret = process.env.STUDIO_PREVIEW_SECRET || (process.env.NODE_ENV !== "production" ? "studio-local-dev-secret-change-me" : "");
  if (!secret) return NextResponse.json({ error: "Not configured." }, { status: 503 });
  const verified = verifyPreviewTokenNow(token, secret);
  if (!verified) return NextResponse.json({ error: "Invalid or expired preview link." }, { status: 401 });
  const job = await loadJob(verified.jobId);
  if (!job || job.previewRevokedAt || verified.revision !== job.revision) {
    return NextResponse.json({ error: "This preview link has been superseded or revoked." }, { status: 401 });
  }
  const safe = safeFileName(name);
  const bytes = await readJobFile(verified.jobId, safe);
  if (!bytes) return NextResponse.json({ error: "File not found for this preview." }, { status: 404 });
  const ext = safe.split(".").pop()?.toLowerCase() || "";
  return new NextResponse(Buffer.from(bytes), {
    status: 200,
    headers: {
      "Content-Type": TYPES[ext] || "application/octet-stream",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "Referrer-Policy": "no-referrer",
      "Cache-Control": "private, no-store",
    },
  });
}
