// Pages projects cannot declare a `send_email` binding, so this Worker holds it
// and `sr-home-prod` calls it over a service binding. The sender is restricted
// in wrangler.toml; the recipient is the fixed MAIL_ADMIN secret.
import { WorkerEntrypoint } from "cloudflare:workers";
import { sendLeadMail, sendSubscriptionMail } from "./messages.ts";
import { runWeeklyDigest, type DigestEnv } from "./weekly.ts";
import registry from "../../src/content/blog/insights-phase1.json";
import type { TenderMeta } from "../../src/lib/tenders.ts";

export default class MailRelay extends WorkerEntrypoint<DigestEnv> {
  async scheduled(controller: { scheduledTime: number }) {
    const notices = registry.articles as { slug: string; tender?: TenderMeta }[];
    await runWeeklyDigest(this.env, notices, new Date(controller.scheduledTime));
  }

  // Deliberately no general "send": a bound caller can only report a subscription.
  subscribed(subscriber: { email: string; sourcePath: string; token: string }) {
    return sendSubscriptionMail(this.env, subscriber);
  }

  leadReport(input: { kind?: string; subject?: string; text?: string; replyTo?: string }) {
    return sendLeadMail(this.env, input);
  }

  // No public surface.
  fetch() {
    return new Response(null, { status: 404 });
  }
}
