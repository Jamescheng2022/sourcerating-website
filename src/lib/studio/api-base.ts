// API base for Studio client calls. Empty = same-origin Next.js API (local/app).
// Staging static build sets NEXT_PUBLIC_STUDIO_API_BASE to the isolated
// Cloudflare Worker origin and NEXT_PUBLIC_STUDIO_STAGING_KEY for the
// staging access header (staging-only; production uses same-origin auth).
export const API_BASE = process.env.NEXT_PUBLIC_STUDIO_API_BASE || "";

export function apiFetch(path: string, init?: RequestInit): Promise<Response> {
  const headers = new Headers(init?.headers || {});
  const stagingKey = process.env.NEXT_PUBLIC_STUDIO_STAGING_KEY;
  if (stagingKey) headers.set("x-staging-key", stagingKey);
  return fetch(`${API_BASE}${path}`, { ...init, headers });
}

export function apiUrl(path: string): string {
  return `${API_BASE}${path}`;
}
