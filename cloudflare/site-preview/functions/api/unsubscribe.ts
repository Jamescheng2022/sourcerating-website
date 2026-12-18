import { PRIVATE_HEADERS, type SubscribeEnv } from "./_subscribers.ts";

// /api/unsubscribe?token=...  GET only asks, so link scanners in mail clients
// cannot unsubscribe anyone; POST (the button, or a mail client's one-click) does it.

const page = (status: number, message: string, form = "") =>
  new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>SR Insight subscription</title>` +
      `<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f6f4ef;color:#18202a;font:16px/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;text-align:center;padding:24px;box-sizing:border-box}` +
      `button{margin-top:8px;min-height:44px;padding:0 24px;border:0;border-radius:99px;background:#1d5fd6;color:#fff;font:600 15px inherit;cursor:pointer}a{color:#1d5fd6}</style></head>` +
      `<body><main><p>${message}</p>${form}<p><a href="/blog">SR Insight</a></p></main></body></html>`,
    {
      status,
      headers: {
        ...PRIVATE_HEADERS,
        "Content-Type": "text/html; charset=utf-8",
        "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'",
      },
    },
  );

export async function onRequest({ request, env }: { request: Request; env: SubscribeEnv }): Promise<Response> {
  if (request.method !== "GET" && request.method !== "POST") return page(405, "Use the link from your email.");
  const token = new URL(request.url).searchParams.get("token") || "";
  if (!/^[0-9a-f]{48}$/.test(token)) return page(404, "This unsubscribe link is not valid.");
  const db = env.SUBSCRIBERS_DB;
  const later = "This could not be done right now. Please try again later.";
  if (!db) return page(503, later);
  try {
    if (request.method === "GET") {
      const row = await db.prepare("SELECT status FROM subscribers WHERE unsubscribe_token = ?1").bind(token).first();
      if (!row) return page(404, "This unsubscribe link is not valid.");
      return page(200, "Stop receiving SR Insight emails?", `<form method="post"><button type="submit">Unsubscribe</button></form>`);
    }
    const done = await db.prepare("UPDATE subscribers SET status = 'unsubscribed' WHERE unsubscribe_token = ?1").bind(token).run();
    return done.meta.changes > 0 ? page(200, "You are unsubscribed.") : page(404, "This unsubscribe link is not valid.");
  } catch (error) {
    console.error(`unsubscribe: storage failed (${(error as Error)?.name ?? "error"})`);
    return page(503, later);
  }
}
