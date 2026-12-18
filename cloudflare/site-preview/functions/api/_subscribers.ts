// Newsletter subscribers in D1 (cloudflare/site-preview/migrations). The row is
// the subscription; mail is a best-effort extra that can never fail a request.

export interface D1Statement {
  bind(...values: unknown[]): D1Statement;
  run(): Promise<{ meta: { changes: number } }>;
  first<T = Record<string, unknown>>(): Promise<T | null>;
}
export interface D1Like {
  prepare(query: string): D1Statement;
}

/**
 * The shape of Cloudflare Email Service's `send_email` binding. Pages projects
 * cannot declare that binding, so on Pages EMAIL is a service binding to
 * cloudflare/mail-relay, which forwards the same call.
 */
export interface MailBinding {
  send(message: {
    to: string;
    from: string;
    subject: string;
    text: string;
    headers?: Record<string, string>;
  }): Promise<unknown>;
}

export interface SubscribeEnv {
  SUBSCRIBERS_DB?: D1Like;
  EMAIL?: MailBinding;
  /** Sender on a domain onboarded to Email Sending. */
  MAIL_FROM?: string;
  /** A verified destination address that hears about new subscribers. */
  MAIL_ADMIN?: string;
  /** "on" also sends the subscriber a confirmation (needs Workers Paid). */
  MAIL_WELCOME?: string;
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

/**
 * Counts this attempt against the visitor and against everyone. The visitor is
 * stored only as a hash salted with a value that lives in the same database.
 */
export async function withinRateLimit(db: D1Like, ip: string, now = Date.now()): Promise<boolean> {
  await db.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES ('ip_salt', ?1)").bind(randomToken()).run();
  const salt = await db.prepare("SELECT value FROM settings WHERE key = 'ip_salt'").first<{ value: string }>();
  const hour = Math.floor(now / 3_600_000);
  await db.prepare("DELETE FROM subscribe_attempts WHERE hour < ?1").bind(hour - 24).run();
  const count = async (client: string) => {
    const row = await db
      .prepare(
        "INSERT INTO subscribe_attempts (client, hour, count) VALUES (?1, ?2, 1) " +
          "ON CONFLICT (client, hour) DO UPDATE SET count = count + 1 RETURNING count",
      )
      .bind(client, hour)
      .first<{ count: number }>();
    return row?.count ?? 0;
  };
  // Stop at the visitor's own limit, so one source cannot use up everyone's.
  if ((await count(await sha256(`${salt?.value}:${ip}`))) > CLIENT_LIMIT_PER_HOUR) return false;
  return (await count("*")) <= GLOBAL_LIMIT_PER_HOUR;
}

export type Saved = { status: "subscribed"; token: string } | { status: "already" };

/** One row per address. Subscribing again after unsubscribing reactivates it and keeps its link. */
export async function saveSubscriber(db: D1Like, email: string, sourcePath: string, now = new Date()): Promise<Saved> {
  const token = randomToken();
  const at = now.toISOString();
  const inserted = await db
    .prepare(
      "INSERT INTO subscribers (email, source_path, created_at, unsubscribe_token, status) " +
        "VALUES (?1, ?2, ?3, ?4, 'active') ON CONFLICT (email) DO NOTHING",
    )
    .bind(email, sourcePath, at, token)
    .run();
  if (inserted.meta.changes > 0) return { status: "subscribed", token };
  const revived = await db
    .prepare(
      "UPDATE subscribers SET status = 'active', source_path = ?2, created_at = ?3 " +
        "WHERE email = ?1 AND status = 'unsubscribed' RETURNING unsubscribe_token",
    )
    .bind(email, sourcePath, at)
    .first<{ unsubscribe_token: string }>();
  return revived ? { status: "subscribed", token: revived.unsubscribe_token } : { status: "already" };
}

export function mailConfigured(env: SubscribeEnv): boolean {
  return Boolean(env.EMAIL && env.MAIL_FROM && (env.MAIL_ADMIN || env.MAIL_WELCOME === "on"));
}

/** Never rejects: an unconfigured, over-quota or failing mail service only logs. */
export async function sendSubscriptionMail(
  env: SubscribeEnv,
  subscriber: { email: string; sourcePath: string; unsubscribeUrl: string },
): Promise<void> {
  if (!mailConfigured(env)) return;
  const send = async (kind: string, message: Parameters<MailBinding["send"]>[0]) => {
    try {
      await env.EMAIL!.send(message);
    } catch (error) {
      // The error code only: a log line must not carry an address.
      console.warn(`subscribe: ${kind} mail not sent (${(error as { code?: string })?.code ?? "error"})`);
    }
  };
  if (env.MAIL_ADMIN) {
    await send("admin", {
      to: env.MAIL_ADMIN,
      from: env.MAIL_FROM!,
      subject: "New SR Insight subscriber",
      text: `${subscriber.email}\nSigned up on ${subscriber.sourcePath}\n`,
    });
  }
  if (env.MAIL_WELCOME === "on") {
    await send("welcome", {
      to: subscriber.email,
      from: env.MAIL_FROM!,
      subject: "You are subscribed to SR Insight",
      text:
        "You asked for new SR Insight articles by email.\n\n" +
        `Unsubscribe at any time: ${subscriber.unsubscribeUrl}\n`,
      headers: {
        "List-Unsubscribe": `<${subscriber.unsubscribeUrl}>`,
        "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
      },
    });
  }
}

// `_headers` covers static files only, so Function responses set their own.
export const PRIVATE_HEADERS = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
};
