import { NextResponse } from "next/server";
import { listJobs } from "@/lib/studio/store";
import { ADMIN_SECURITY_HEADERS, adminDeniedBody, checkAdminRequest } from "@/lib/studio/admin-auth";

export async function GET(request: Request) {
  const state = checkAdminRequest(request);
  if (state !== "ok") {
    const { status, error } = adminDeniedBody(state);
    return NextResponse.json({ error }, { status, headers: ADMIN_SECURITY_HEADERS });
  }
  const jobs = await listJobs();
  return NextResponse.json({ jobs }, { headers: ADMIN_SECURITY_HEADERS });
}
