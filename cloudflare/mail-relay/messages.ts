// The only two messages this site sends. Recipient, sender, wording and links
// are fixed here from the relay's own settings; a caller supplies just the facts
// of one new subscription.
import { normalizeEmail, normalizeSourcePath } from "../site-preview/functions/api/_subscribers.ts";

export interface MailEnv {
  /** Cloudflare's `send_email` binding. */
  EMAIL: {
    send(message: {
      to: string;
      from: string;
      replyTo?: string;
      subject: string;
      text: string;
      headers?: Record<string, string>;
    }): Promise<unknown>;
  };
  /** Sender on a domain onboarded to Email Sending. */
  MAIL_FROM?: string;
  /** A verified destination address that hears about new subscribers. */
  MAIL_ADMIN?: string;
  /** "on" also sends the subscriber a confirmation (needs Workers Paid and SITE_ORIGIN). */
  MAIL_WELCOME?: string;
  /** e.g. https://www.sourcerating.com, for the unsubscribe link. */
  SITE_ORIGIN?: string;
}

async function sendOne(env: MailEnv, kind: string, message: Parameters<MailEnv["EMAIL"]["send"]>[0]): Promise<boolean> {
  if (!env.MAIL_FROM) return false;
  try {
    await env.EMAIL.send(message);
    return true;
  } catch (error) {
    console.warn(`mail-relay: ${kind} mail not sent (${(error as { code?: string })?.code ?? "error"})`);
    return false;
  }
}

/** Never rejects for a mail failure: an over-quota or failing service only logs. */
export async function sendSubscriptionMail(env: MailEnv, input: { email: string; sourcePath: string; token: string }): Promise<void> {
  const email = normalizeEmail(input?.email);
  const token = typeof input?.token === "string" && /^[0-9a-f]{48}$/.test(input.token) ? input.token : "";
  if (!email || !token || !env.MAIL_FROM) return;
  const from = env.MAIL_FROM;
  if (env.MAIL_ADMIN) {
    await sendOne(env, "admin", {
      to: env.MAIL_ADMIN,
      from,
      subject: "New SR Insight subscriber",
      text: `${email}\nSigned up on ${normalizeSourcePath(input.sourcePath)}\n`,
    });
  }
  if (env.MAIL_WELCOME === "on" && env.SITE_ORIGIN) {
    const unsubscribeUrl = new URL(`/api/unsubscribe?token=${token}`, env.SITE_ORIGIN).href;
    await sendOne(env, "welcome", {
      to: email,
      from,
      subject: "You are subscribed to SR Insight",
      text: `You asked for new SR Insight articles by email.\n\nUnsubscribe at any time: ${unsubscribeUrl}\n`,
      headers: { "List-Unsubscribe": `<${unsubscribeUrl}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
    });
  }
}

/** Send a contact, risk-screen or Studio enquiry notice to the fixed verified admin inbox. */
export async function sendLeadMail(
  env: MailEnv,
  input: { kind?: string; subject?: string; text?: string; replyTo?: string },
): Promise<boolean> {
  if (!env.MAIL_ADMIN || !env.MAIL_FROM) return false;
  const kind = input.kind === "risk-screen" || input.kind === "studio-enquiry" ? input.kind : "contact";
  const subject = (input.subject || "New Source Rating form submission")
    .replace(/[\r\n]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 180) || "New Source Rating form submission";
  const text = typeof input.text === "string" ? input.text.slice(0, 30_000) : "";
  if (!text.trim()) return false;
  const replyTo = normalizeEmail(input.replyTo);
  return sendOne(env, kind, {
    to: env.MAIL_ADMIN,
    from: env.MAIL_FROM,
    subject,
    text,
    ...(replyTo ? { replyTo } : {}),
  });
}
