import { createHash, timingSafeEqual } from "node:crypto";
import { studioEnabled } from "./availability";

// Server-side admin authentication for the Next.js route handlers.
//
// The browser dashboard authenticates with the staging Worker session cookie
// (see cloudflare/staging/src/index.ts). The admin token header remains for
// scripts and machines only: it is never accepted from a URL query string or
// a JSON body, and it is compared in constant time.

export const JOB_ID_RE = /^job-[0-9a-fA-F-]{36}$/;

export function isValidJobId(value: unknown): value is string {
  return typeof value === "string" && JOB_ID_RE.test(value);
}

/** Constant-time comparison for equal-length digests (length is always 32). */
export function constantTimeEqual(a: string, b: string): boolean {
  if (!a || !b) return false;
  const ha = createHash("sha256").update(a, "utf8").digest();
  const hb = createHash("sha256").update(b, "utf8").digest();
  return timingSafeEqual(ha, hb);
}

export type AdminAuthState = "ok" | "disabled" | "not-configured" | "unauthorized";

export function checkAdminRequest(request: Request): AdminAuthState {
  if (!studioEnabled()) return "disabled";
  const expected = process.env.STUDIO_ADMIN_TOKEN || "";
  if (!expected) return "not-configured";
  const provided = request.headers.get("x-studio-admin-key") || "";
  if (!provided) return "unauthorized";
  return constantTimeEqual(provided, expected) ? "ok" : "unauthorized";
}

export function adminDeniedBody(state: Exclude<AdminAuthState, "ok">): { status: number; error: string } {
  switch (state) {
    case "disabled":
      return { status: 503, error: "Studio is not enabled in this deployment." };
    case "not-configured":
      return { status: 503, error: "Admin not configured." };
    default:
      return { status: 401, error: "Unauthorized." };
  }
}

/** Response headers for anything the admin routes return. */
export const ADMIN_SECURITY_HEADERS: Record<string, string> = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "no-referrer",
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
};
