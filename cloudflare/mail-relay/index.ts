// Pages projects cannot declare a `send_email` binding, so this Worker holds it
// and `sr-home-prod` calls it over a service binding. The sender is restricted
// in wrangler.toml; the recipient is the fixed MAIL_ADMIN secret.
import { WorkerEntrypoint } from "cloudflare:workers";
import { sendLeadMail, sendSubscriptionMail, type MailEnv } from "./messages.ts";

export default class MailRelay extends WorkerEntrypoint<MailEnv> {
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
