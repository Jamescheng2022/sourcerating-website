import { NextResponse } from "next/server";
import { readJobFile, safeFileName } from "@/lib/studio/store";
import { ADMIN_SECURITY_HEADERS, adminDeniedBody, checkAdminRequest, isValidJobId } from "@/lib/studio/admin-auth";

export async function GET(request: Request) {
  const state = checkAdminRequest(request);
  if (state !== "ok") {
    const { status, error } = adminDeniedBody(state);
    return NextResponse.json({ error }, { status, headers: ADMIN_SECURITY_HEADERS });
  }
  const url = new URL(request.url);
  const jobId = url.searchParams.get("jobId") || "";
  const name = safeFileName(url.searchParams.get("name") || "");
  if (!isValidJobId(jobId) || !name) {
    return NextResponse.json({ error: "A valid jobId and name are required." }, { status: 400, headers: ADMIN_SECURITY_HEADERS });
  }
  const bytes = await readJobFile(jobId, name);
  if (!bytes) return NextResponse.json({ error: "File not found." }, { status: 404, headers: ADMIN_SECURITY_HEADERS });
  return new NextResponse(Buffer.from(bytes), {
    status: 200,
    headers: {
      ...ADMIN_SECURITY_HEADERS,
      "Content-Type": "application/octet-stream",
      "Content-Disposition": `attachment; filename="${name.replace(/["\\\r\n]/g, "")}"`,
      "Content-Security-Policy": "default-src 'none'; sandbox",
    },
  });
}
