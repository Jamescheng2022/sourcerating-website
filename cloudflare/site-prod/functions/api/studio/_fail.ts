const HEADERS = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "X-Content-Type-Options": "nosniff",
};

// Public Studio enquiries use email (NEXT_PUBLIC_STUDIO_MANUAL_INTAKE=1).
// No writable filesystem/R2-backed Studio API is exposed on Cloudflare Pages.
export const failClosed = (): Response =>
  Response.json({ error: "Studio service is not enabled in this deployment." }, { status: 503, headers: HEADERS });
