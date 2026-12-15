import { NextResponse } from "next/server";
import { listJobs } from "@/lib/studio/store";

export async function GET(request: Request) {
  const expected = process.env.STUDIO_ADMIN_TOKEN;
  if (!expected) return NextResponse.json({ error: "Admin not configured." }, { status: 503 });
  const url = new URL(request.url);
  const key = url.searchParams.get("key") || request.headers.get("x-studio-admin-key") || "";
  if (key !== expected) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const jobs = await listJobs();
  return NextResponse.json({ jobs });
}
