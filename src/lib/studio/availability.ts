// Studio availability policy (no I/O, importable from server components,
// route handlers and the sitemap).
//
// Production is fail-closed by default: the Next.js app ships only the public
// *visual* preview (static demo pages). The Studio service itself runs on the
// single durable Cloudflare topology (Worker + D1 + private R2). Turning the
// service on here requires BOTH an explicit opt-in and a durable storage
// backend; an unset variable, a typo or the local dry-run adapter keeps it off.

/** Storage adapters that actually persist jobs/files outside the build machine. */
export const DURABLE_STORAGE_MODES = ["cloudflare-d1"] as const;

export function studioStorageMode(): string {
  return process.env.STUDIO_STORAGE_MODE || "local-dry-run";
}

export function studioStorageIsDurable(): boolean {
  return (DURABLE_STORAGE_MODES as readonly string[]).includes(studioStorageMode());
}

/**
 * The Studio service (intake + admin) is available only when explicitly
 * enabled with `STUDIO_ENABLED=true` *and* a durable storage backend is
 * configured. `local-dry-run` is never a production backend.
 */
export function studioEnabled(): boolean {
  return process.env.STUDIO_ENABLED === "true" && studioStorageIsDurable();
}

/** Static visual preview (demo pages) stays reachable; it holds no customer data. */
export function studioVisualPreviewAvailable(): boolean {
  return studioEnabled();
}
