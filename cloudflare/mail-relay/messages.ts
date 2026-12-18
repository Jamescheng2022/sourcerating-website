// The only two messages this site sends. Recipient, sender, wording and links
// are fixed here from the relay's own settings; a caller supplies just the facts
// of one new subscription.
import { normalizeEmail, normalizeSourcePath } from "../site-preview/functions/api/_subscribers.ts";

export interface MailEnv {
  /** Cloudflare's `send_email` binding. */
  EMAIL: {
    send(message: { to: string; from: string; subject: string; text: string; headers?: Record<string, string> }): Promise<unknown>;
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

/** Never rejects for a mail failure: an over-quota or failing service only logs. */
export async function sendSubscriptionMail(env: MailEnv, input: { email: string; sourcePath: string; token: string }): Promise<void> {
  const email = normalizeEmail(input?.email);
  const token = typeof input?.token === "string" && /^[0-9a-f]{48}$/.test(input.token) ? input.token : "";
  if (!email || !token || !env.MAIL_FROM) return;
  const from = env.MAIL_FROM;
  const send = async (kind: string, message: Parameters<MailEnv["EMAIL"]["send"]>[0]) => {
    try {
      await env.EMAIL.send(message);
    } catch (error) {
      console.warn(`mail-relay: ${kind} mail not sent (${(error as { code?: string })?.code ?? "error"})`);
    }
  };
  if (env.MAIL_ADMIN) {
    await send("admin", {
      to: env.MAIL_ADMIN,
      from,
      subject: "New SR Insight subscriber",
      text: `${email}\nSigned up on ${normalizeSourcePath(input.sourcePath)}\n`,
    });
  }
  if (env.MAIL_WELCOME === "on" && env.SITE_ORIGIN) {
    const unsubscribeUrl = new URL(`/api/unsubscribe?token=${token}`, env.SITE_ORIGIN).href;
    await send("welcome", {
      to: email,
      from,
      subject: "You are subscribed to SR Insight",
      text: `You asked for new SR Insight articles by email.\n\nUnsubscribe at any time: ${unsubscribeUrl}\n`,
      headers: { "List-Unsubscribe": `<${unsubscribeUrl}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
    });
  }
}
