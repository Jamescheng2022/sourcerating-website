import { onRequestGet } from "../../../../../functions/api/domains/search.ts";
import { proxyDomainLookup } from "./_fallback.ts";

const STOP_HEADERS = {
  Allow: "GET",
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "X-Content-Type-Options": "nosniff",
  "Content-Type": "application/json; charset=utf-8",
};

export const onRequest = ({
  request,
  env,
}: {
  request: Request;
  env: { CF_ACCOUNT_ID?: string; CF_REGISTRAR_READ_TOKEN?: string };
}): Promise<Response> => {
  if (request.method !== "GET") return Promise.resolve(Response.json({ error: "Use GET." }, { status: 405, headers: STOP_HEADERS }));
  if (!env.CF_REGISTRAR_READ_TOKEN) return proxyDomainLookup(request, "search");
  return onRequestGet({ request, env });
};
