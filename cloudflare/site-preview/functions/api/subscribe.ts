import {
  MAX_BODY_BYTES,
  PRIVATE_HEADERS,
  mailConfigured,
  normalizeEmail,
  normalizeSourcePath,
  saveSubscriber,
  sendSubscriptionMail,
  withinRateLimit,
  type SubscribeEnv,
} from "./_subscribers.ts";

// POST /api/subscribe  {"email": "...", "path": "/blog", "company_fax": ""}
// -> {ok: true, status: "subscribed" | "already", notification: "queued" | "off"}
// -> {ok: false, error: "<sentence the form shows>"}

const reply = (status: number, body: Record<string, unknown>, headers: Record<string, string> = {}) =>
  Response.json(body, { status, headers: { ...PRIVATE_HEADERS, ...headers } });
const refuse = (status: number, error: string, headers?: Record<string, string>) => reply(status, { ok: false, error }, headers);

const UNAVAILABLE = "Subscriptions are unavailable right now. Please try again later.";

interface Context {
  request: Request;
  env: SubscribeEnv;
  waitUntil(promise: Promise<unknown>): void;
}

export async function onRequest({ request, env, waitUntil }: Context): Promise<Response> {
  if (request.method !== "POST") return refuse(405, "Use POST.", { Allow: "POST" });

  // Only this site's own form: a browser names the page's origin on every POST,
  // and a JSON content type cannot be sent cross-origin without a preflight.
  const origin = request.headers.get("Origin");
  if (origin && origin !== new URL(request.url).origin) return refuse(403, "Please subscribe from the SourceRating site.");
  if (!/^application\/json\b/i.test(request.headers.get("Content-Type") || "")) return refuse(415, "Send JSON.");

  if (Number(request.headers.get("Content-Length") || 0) > MAX_BODY_BYTES) return refuse(413, "That request is too large.");
  let body: Record<string, unknown>;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY_BYTES) return refuse(413, "That request is too large.");
    body = JSON.parse(text) ?? {};
  } catch {
    return refuse(400, "That request could not be read.");
  }

  // A field people never see. Refused, never reported as a subscription.
  if (body.company_fax) return refuse(400, "Could not subscribe. Please reload the page and try again.");

  const email = normalizeEmail(body.email);
  if (!email) return refuse(400, "Please enter a valid email address.");
  const sourcePath = normalizeSourcePath(body.path);

  const db = env.SUBSCRIBERS_DB;
  if (!db) return refuse(503, UNAVAILABLE);
  try {
    if (!(await withinRateLimit(db, request.headers.get("CF-Connecting-IP") || "unknown"))) {
      return refuse(429, "Too many attempts. Please try again in an hour.", { "Retry-After": "3600" });
    }
    const saved = await saveSubscriber(db, email, sourcePath);
    if (saved.status === "already") return reply(200, { ok: true, status: "already", notification: "off" });
    const unsubscribeUrl = new URL(`/api/unsubscribe?token=${saved.token}`, request.url).href;
    waitUntil(sendSubscriptionMail(env, { email, sourcePath, unsubscribeUrl }));
    return reply(200, { ok: true, status: "subscribed", notification: mailConfigured(env) ? "queued" : "off" });
  } catch (error) {
    console.error(`subscribe: storage failed (${(error as Error)?.name ?? "error"})`);
    return refuse(503, UNAVAILABLE);
  }
}
