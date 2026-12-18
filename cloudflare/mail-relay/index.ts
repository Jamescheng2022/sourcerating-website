// Not deployed. Pages projects cannot declare a `send_email` binding, so this
// Worker holds it and the site's Pages Function calls it over a service binding.
// Deploy only after a sending domain is onboarded to Email Sending:
//   cd cloudflare/mail-relay && npx wrangler deploy
// then add the [[services]] block in cloudflare/site-preview/wrangler.toml.
import { WorkerEntrypoint } from "cloudflare:workers";
import { sendSubscriptionMail, type MailEnv } from "./messages.ts";

export default class MailRelay extends WorkerEntrypoint<MailEnv> {
  // Deliberately no general "send": a bound caller can only report a subscription.
  subscribed(subscriber: { email: string; sourcePath: string; token: string }) {
    return sendSubscriptionMail(this.env, subscriber);
  }

  // No public surface.
  fetch() {
    return new Response(null, { status: 404 });
  }
}
