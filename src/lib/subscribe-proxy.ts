// Server-side proxy from the Next/Vercel production routes to the dedicated
// Cloudflare subscription worker. The worker owns the D1-backed subscription
// state; Vercel only validates and forwards the public contract.

const MAX_BODY_BYTES = 2048;
const TIMEOUT_MS = 15_000;
const UNAVAILABLE = "Subscriptions are unavailable right now. Please try again later.";

const PRIVATE_HEADERS = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
};

export type SubscriptionKind = "subscribe" | "unsubscribe";

function jsonResponse(status: number, body: Record<string, unknown>, extra: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...PRIVATE_HEADERS,
      "Content-Type": "application/json; charset=utf-8",
      ...extra,
    },
  });
}

function errorResponse(status: number, error: string, extra: Record<string, string> = {}): Response {
  return jsonResponse(status, { ok: false, error }, extra);
}

function upstreamBase(): string | null {
  const raw = process.env.SUBSCRIBE_UPSTREAM?.trim();
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.username || parsed.password || parsed.search || parsed.hash) return null;
    const local = ["localhost", "127.0.0.1", "[::1]"].includes(parsed.hostname);
    if (parsed.protocol !== "https:" && !(parsed.protocol === "http:" && local)) return null;
    return parsed.toString().replace(/\/+$/, "");
  } catch {
    return null;
  }
}

function proxySecret(): string {
  return process.env.SUBSCRIBE_PROXY_SECRET?.trim() || "";
}

function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    const submitted = new URL(origin);
    const requestUrl = new URL(request.url);
    const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
    const host = forwardedHost || request.headers.get("host") || requestUrl.host;
    const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
    const protocol = forwardedProto || requestUrl.protocol.replace(":", "");
    return submitted.host === host && submitted.protocol === `${protocol}:`;
  } catch {
    return false;
  }
}

function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip")?.trim() || "";
}

async function readBoundedText(request: Request, limit: number): Promise<string | null> {
  if (!request.body) return "";
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let text = "";
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel().catch(() => {});
      return null;
    }
    text += decoder.decode(value, { stream: true });
  }
}

export async function proxySubscription(request: Request, kind: SubscriptionKind): Promise<Response> {
  const method = request.method.toUpperCase();
  if (method === "POST" && kind === "subscribe") {
    if (!sameOrigin(request)) return errorResponse(403, "Please subscribe from the SourceRating site.");
    if (!/^application\/json\b/i.test(request.headers.get("content-type") || "")) return errorResponse(415, "Send JSON.");
  }

  const base = upstreamBase();
  const secret = proxySecret();
  if (!base || !secret) return errorResponse(503, UNAVAILABLE);

  let body: string | undefined;
  if (method === "POST") {
    const declared = Number(request.headers.get("content-length") || 0);
    if (Number.isFinite(declared) && declared > MAX_BODY_BYTES) return errorResponse(413, "That request is too large.");
    const text = await readBoundedText(request, MAX_BODY_BYTES);
    if (text === null) return errorResponse(413, "That request is too large.");
    body = text;
  }

  const requestUrl = new URL(request.url);
  const target = `${base}/api/${kind}${requestUrl.search}`;
  const headers = new Headers({ Accept: "application/json" });
  const origin = request.headers.get("origin");
  if (origin) headers.set("Origin", origin);
  if (method === "POST") {
    headers.set("Content-Type", kind === "subscribe" ? "application/json" : request.headers.get("content-type") || "application/x-www-form-urlencoded");
  }
  headers.set("x-sr-proxy-secret", secret);
  const ip = clientIp(request);
  if (ip) headers.set("x-sr-client-ip", ip);

  let upstream: Response;
  try {
    upstream = await fetch(target, {
      method,
      headers,
      body,
      redirect: "manual",
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    console.error(`subscribe-proxy: upstream unavailable (${(error as { name?: string })?.name ?? "error"})`);
    return errorResponse(503, UNAVAILABLE);
  }

  const responseHeaders = new Headers(PRIVATE_HEADERS);
  for (const name of ["content-type", "allow", "retry-after", "location"]) {
    const value = upstream.headers.get(name);
    if (value) responseHeaders.set(name, value);
  }
  return new Response(upstream.body, { status: upstream.status, headers: responseHeaders });
}
