import { NextResponse } from "next/server";
import { readJobFile, safeFileName } from "@/lib/studio/store";

export async function GET(request: Request) {
  const expected = process.env.STUDIO_ADMIN_TOKEN;
  if (!expected) return NextResponse.json({ error: "Admin not configured." }, { status: 503 });
  const url = new URL(request.url);
  const key = url.searchParams.get("key") || request.headers.get("x-studio-admin-key") || "";
  if (key !== expected) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const jobId = url.searchParams.get("jobId") || "";
  const name = safeFileName(url.searchParams.get("name") || "");
  if (!jobId || !name) return NextResponse.json({ error: "jobId and name are required." }, { status: 400 });
  const bytes = await readJobFile(jobId, name);
  if (!bytes) return NextResponse.json({ error: "File not found." }, { status: 404 });
  return new NextResponse(Buffer.from(bytes), {
    status: 200,
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Disposition": `attachment; filename="${name.replace(/"/g, "")}"`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}
