import {
  MAX_BODY_BYTES,
  PRIVATE_HEADERS,
  normalizeEmail,
  normalizeSourcePath,
  readBounded,
  saveSubscriber,
  withinRateLimit,
  type SubscribeEnv,
} from "./_subscribers.ts";
import {
  normalizeTenderBucketPreferences,
  tenderDigestSourcePath,
} from "../../../../src/lib/tender-buckets.ts";

// POST /api/subscribe  {"email": "...", "path": "/blog", "company_fax": "",
//                       "tender_bucket"?: {"country","category","deadline","frequency"}}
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

function safeEqual(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function allowedOrigin(request: Request, env: SubscribeEnv): string | null {
  const configured = env.SITE_ORIGIN?.trim();
  if (!configured) return new URL(request.url).origin;
  try {
    return new URL(configured).origin;
  } catch {
    return null;
  }
}

function clientAddress(request: Request, env: SubscribeEnv): string {
  const presented = request.headers.get("x-sr-proxy-secret") || "";
  const forwarded = request.headers.get("x-sr-client-ip")?.trim() || "";
  if (forwarded && env.EDGE_PROXY_SECRET && safeEqual(presented, env.EDGE_PROXY_SECRET)) return forwarded.slice(0, 80);
  return request.headers.get("CF-Connecting-IP") || "unknown";
}

/** 405 only when the database and its tables are there; the deploy check relies on it. */
async function refuseGet(env: SubscribeEnv): Promise<Response> {
  try {
    if (!env.SUBSCRIBERS_DB) return refuse(503, UNAVAILABLE);
    await env.SUBSCRIBERS_DB.prepare("SELECT 1 FROM subscribers, subscribe_attempts, settings LIMIT 1").first();
  } catch {
    return refuse(503, UNAVAILABLE);
  }
  return refuse(405, "Use POST.", { Allow: "POST" });
}

export async function onRequest({ request, env, waitUntil }: Context): Promise<Response> {
  if (request.method === "GET") return refuseGet(env);
  if (request.method !== "POST") return refuse(405, "Use POST.", { Allow: "POST" });

  // Only this site's own form: a browser names the page's origin on every POST,
  // and a JSON content type cannot be sent cross-origin without a preflight.
  const origin = request.headers.get("Origin");
  const expectedOrigin = allowedOrigin(request, env);
  if (origin && (!expectedOrigin || origin !== expectedOrigin)) return refuse(403, "Please subscribe from the SourceRating site.");
  if (!/^application\/json\b/i.test(request.headers.get("Content-Type") || "")) return refuse(415, "Send JSON.");

  if (Number(request.headers.get("Content-Length") || 0) > MAX_BODY_BYTES) return refuse(413, "That request is too large.");
  let body: Record<string, unknown>;
  try {
    const text = await readBounded(request, MAX_BODY_BYTES);
    if (text === null) return refuse(413, "That request is too large.");
    body = JSON.parse(text) ?? {};
  } catch {
    return refuse(400, "That request could not be read.");
  }

  // A field people never see. Refused, never reported as a subscription.
  if (body.company_fax) return refuse(400, "Could not subscribe. Please reload the page and try again.");

  const email = normalizeEmail(body.email);
  if (!email) return refuse(400, "Please enter a valid email address.");
  let sourcePath = normalizeSourcePath(body.path);
  if (body.tender_bucket !== undefined) {
    const tenderBucket = normalizeTenderBucketPreferences(body.tender_bucket);
    if (!tenderBucket) return refuse(400, "Please check the tender digest preferences.");
    const digestPath = tenderDigestSourcePath(tenderBucket);
    if (digestPath.length > 200) return refuse(400, "Please check the tender digest preferences.");
    sourcePath = digestPath;
  }

  const db = env.SUBSCRIBERS_DB;
  if (!db) return refuse(503, UNAVAILABLE);
  try {
    if (!(await withinRateLimit(db, clientAddress(request, env)))) {
      return refuse(429, "Too many attempts. Please try again in an hour.", { "Retry-After": "3600" });
    }
    const saved = await saveSubscriber(db, email, sourcePath);
    if (saved.status === "already") return reply(200, { ok: true, status: "already", notification: "off" });
    if (saved.status === "unsubscribed") {
      return reply(409, { ok: false, status: "unsubscribed", error: "This address unsubscribed. Email contact@sourcerating.com to rejoin." });
    }
    const { token } = saved;
    const mailer = env.MAILER;
    if (mailer) {
      // Never fails the request. The error code only: a log line must not carry an address.
      waitUntil(
        (async () => mailer.subscribed({ email, sourcePath, token }))().catch((error) => {
          console.warn(`subscribe: mail not handed over (${(error as { code?: string })?.code ?? "error"})`);
        }),
      );
    }
    return reply(200, { ok: true, status: "subscribed", notification: mailer ? "queued" : "off" });
  } catch (error) {
    console.error(`subscribe: storage failed (${(error as Error)?.name ?? "error"})`);
    return refuse(503, UNAVAILABLE);
  }
}
