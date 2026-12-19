import { onRequest as subscribe } from "../site-preview/functions/api/subscribe.ts";
import { onRequest as unsubscribe } from "../site-preview/functions/api/unsubscribe.ts";
import type { SubscribeEnv } from "../site-preview/functions/api/_subscribers.ts";

interface ExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
}

const NOINDEX = { "X-Robots-Tag": "noindex, nofollow", "X-Content-Type-Options": "nosniff", "Cache-Control": "no-store" };

const worker = {
  async fetch(request: Request, env: SubscribeEnv, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/api/subscribe") {
      return subscribe({ request, env, waitUntil: (promise) => ctx.waitUntil(promise) });
    }
    if (url.pathname === "/api/unsubscribe") {
      return unsubscribe({ request, env });
    }
    return Response.json({ error: "Not found." }, { status: 404, headers: NOINDEX });
  },
};

export default worker;
