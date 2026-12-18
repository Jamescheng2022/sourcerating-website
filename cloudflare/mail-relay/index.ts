// Not deployed. Pages projects cannot declare a `send_email` binding, so this
// Worker holds it and the site's Pages Function calls it over a service binding.
// Deploy only after a sending domain is onboarded to Email Sending:
//   cd cloudflare/mail-relay && npx wrangler deploy
// then add the [[services]] block in cloudflare/site-preview/wrangler.toml.
import { WorkerEntrypoint } from "cloudflare:workers";

type Env = { EMAIL: { send(message: unknown): Promise<unknown> } };

export default class MailRelay extends WorkerEntrypoint<Env> {
  send(message: unknown) {
    return this.env.EMAIL.send(message);
  }

  // No public surface.
  fetch() {
    return new Response(null, { status: 404 });
  }
}
