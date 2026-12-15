// API base for Studio client calls. Empty = same-origin (Next.js app or the
// staging Worker serving the UI). Auth on staging is a server-side session
// cookie (HttpOnly) — no credentials are embedded in client code. CSRF token
// is read from the non-HttpOnly sr_csrf cookie and sent as a header.
export const API_BASE = process.env.NEXT_PUBLIC_STUDIO_API_BASE || "";

function csrfHeader(): string | null {
  try {
    const m = document.cookie.match(/(?:^|;\s*)sr_csrf=([^;]*)/);
    return m ? decodeURIComponent(m[1]) : null;
  } catch {
    return null;
  }
}

export function apiFetch(path: string, init?: RequestInit): Promise<Response> {
  const headers = new Headers(init?.headers || {});
  const method = (init?.method || "GET").toUpperCase();
  if (method !== "GET" && method !== "HEAD") {
    const csrf = csrfHeader();
    if (csrf) headers.set("x-csrf-token", csrf);
  }
  return fetch(`${API_BASE}${path}`, { ...init, headers, credentials: "same-origin" });
}

export function apiUrl(path: string): string {
  return `${API_BASE}${path}`;
}
