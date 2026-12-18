// Newsletter subscribers in D1 (cloudflare/site-preview/migrations). The row is
// the subscription; mail is a best-effort extra that can never fail a request.
// The messages themselves are written by cloudflare/mail-relay.

export interface D1Statement {
  bind(...values: unknown[]): D1Statement;
  run(): Promise<{ meta: { changes: number } }>;
  first<T = Record<string, unknown>>(): Promise<T | null>;
}
export interface D1Like {
  prepare(query: string): D1Statement;
}

/**
 * A service binding to cloudflare/mail-relay. Pages projects cannot declare
 * Cloudflare's `send_email` binding, and the relay offers no general "send".
 */
export interface Mailer {
  subscribed(subscriber: { email: string; sourcePath: string; token: string }): Promise<unknown>;
}

export interface SubscribeEnv {
  SUBSCRIBERS_DB?: D1Like;
  MAILER?: Mailer;
}

export const MAX_BODY_BYTES = 2048;
export const CLIENT_LIMIT_PER_HOUR = 5;
export const GLOBAL_LIMIT_PER_HOUR = 200;

const EMAIL_SHAPE =
  /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{0,61}[a-z0-9]$/;

/** The stored form of an address, or "" when it is not one. */
export function normalizeEmail(value: unknown): string {
  if (typeof value !== "string") return "";
  const email = value.trim().toLowerCase();
  if (email.length > 254 || email.indexOf("@") > 64 || !EMAIL_SHAPE.test(email)) return "";
  return email;
}

/** A path on this site; anything else is recorded as "/". */
export function normalizeSourcePath(value: unknown): string {
  return typeof value === "string" && value.length <= 200 && /^\/(?!\/)[A-Za-z0-9\-._~/%]*$/.test(value) ? value : "/";
}

export function randomToken(): string {
  return [...crypto.getRandomValues(new Uint8Array(24))].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function sha256(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** The body as text, or null once it passes `limit` bytes; nothing past the limit is kept. */
export async function readBounded(request: Request, limit: number): Promise<string | null> {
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

/**
 * Counts this attempt against the visitor and against everyone. The visitor is
 * stored only as a hash salted with a value that lives in the same database.
 */
export async function withinRateLimit(db: D1Like, ip: string, now = Date.now()): Promise<boolean> {
  const readSalt = () => db.prepare("SELECT value FROM settings WHERE key = 'ip_salt'").first<{ value: string }>();
  let salt = await readSalt();
  if (!salt) {
    await db.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES ('ip_salt', ?1)").bind(randomToken()).run();
    salt = await readSalt();
  }
  const hour = Math.floor(now / 3_600_000);
  const client = await sha256(`${salt?.value}:${ip}`);
  const used = async (who: string) => {
    const row = await db
      .prepare("SELECT count FROM subscribe_attempts WHERE client = ?1 AND hour = ?2")
      .bind(who, hour)
      .first<{ count: number }>();
    return row?.count ?? 0;
  };
  // Traffic already over a limit is turned away by reads alone: it writes nothing.
  if ((await used(client)) >= CLIENT_LIMIT_PER_HOUR || (await used("*")) >= GLOBAL_LIMIT_PER_HOUR) return false;
  const count = async (who: string) => {
    const row = await db
      .prepare(
        "INSERT INTO subscribe_attempts (client, hour, count) VALUES (?1, ?2, 1) " +
          "ON CONFLICT (client, hour) DO UPDATE SET count = count + 1 RETURNING count",
      )
      .bind(who, hour)
      .first<{ count: number }>();
    return row?.count ?? 0;
  };
  // Stop at the visitor's own limit, so one source cannot use up everyone's.
  if ((await count(client)) > CLIENT_LIMIT_PER_HOUR) return false;
  const everyone = await count("*");
  // Old buckets are cleared once an hour, by its first attempt.
  if (everyone === 1) await db.prepare("DELETE FROM subscribe_attempts WHERE hour < ?1").bind(hour - 24).run();
  return everyone <= GLOBAL_LIMIT_PER_HOUR;
}

export type Saved = { status: "subscribed"; token: string } | { status: "already" } | { status: "unsubscribed" };

/**
 * One row per address. An unsubscribe stays in force: the form cannot undo it,
 * because nothing here proves that the sender owns the mailbox.
 */
export async function saveSubscriber(db: D1Like, email: string, sourcePath: string, now = new Date()): Promise<Saved> {
  const token = randomToken();
  const inserted = await db
    .prepare(
      "INSERT INTO subscribers (email, source_path, created_at, unsubscribe_token, status) " +
        "VALUES (?1, ?2, ?3, ?4, 'active') ON CONFLICT (email) DO NOTHING",
    )
    .bind(email, sourcePath, now.toISOString(), token)
    .run();
  if (inserted.meta.changes > 0) return { status: "subscribed", token };
  const row = await db.prepare("SELECT status FROM subscribers WHERE email = ?1").bind(email).first<{ status: string }>();
  return { status: row?.status === "unsubscribed" ? "unsubscribed" : "already" };
}

// `_headers` covers static files only, so Function responses set their own.
export const PRIVATE_HEADERS = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
};
