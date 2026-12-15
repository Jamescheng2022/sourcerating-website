import { NextResponse } from "next/server";
import { loadJob, readJobFile, safeFileName } from "@/lib/studio/store";
import { verifyPreviewTokenNow } from "@/lib/studio/token";
import { isPreviewTokenStale } from "@/lib/studio/core";
import { studioEnabled } from "@/lib/studio/availability";

// Customer-facing preview files are images only. Documents (PDF/Office) are
// never served to the customer on this route; administrators download them
// through the separate authenticated admin route.
const IMAGE_TYPES: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
};

const BASE_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Cache-Control": "private, no-store",
  "Content-Security-Policy": "default-src 'none'; sandbox",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
};

export async function GET(request: Request) {
  if (!studioEnabled()) {
    return NextResponse.json({ error: "Studio is not available in this deployment." }, { status: 503, headers: BASE_HEADERS });
  }
  const url = new URL(request.url);
  const token = url.searchParams.get("token") || "";
  const name = url.searchParams.get("name") || "";
  const secret = process.env.STUDIO_PREVIEW_SECRET || (process.env.NODE_ENV !== "production" ? "studio-local-dev-secret-change-me" : "");
  if (!secret) return NextResponse.json({ error: "Not configured." }, { status: 503, headers: BASE_HEADERS });
  const verified = verifyPreviewTokenNow(token, secret);
  if (!verified) return NextResponse.json({ error: "Invalid or expired preview link." }, { status: 401, headers: BASE_HEADERS });
  const job = await loadJob(verified.jobId);
  if (!job) return NextResponse.json({ error: "Preview not found." }, { status: 404, headers: BASE_HEADERS });
  if (isPreviewTokenStale(job, verified)) {
    return NextResponse.json({ error: "This preview link has been superseded or revoked." }, { status: 401, headers: BASE_HEADERS });
  }
  const safe = safeFileName(name);
  const ext = safe.split(".").pop()?.toLowerCase() || "";
  const contentType = IMAGE_TYPES[ext];
  if (!contentType) {
    return NextResponse.json({ error: "Only image previews are served on this route." }, { status: 415, headers: BASE_HEADERS });
  }
  const bytes = await readJobFile(verified.jobId, safe);
  if (!bytes) return NextResponse.json({ error: "File not found for this preview." }, { status: 404, headers: BASE_HEADERS });
  return new NextResponse(Buffer.from(bytes), {
    status: 200,
    headers: { ...BASE_HEADERS, "Content-Type": contentType },
  });
}
