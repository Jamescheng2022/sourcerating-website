// GET /api/domains/check?domains=a.com,b.ai   (up to 10 addresses)
// Read-only availability and price lookup. It uses Cloudflare's domain-check lookup and
// nothing else: it never registers or buys an address.
// Not configured: 200 { configured: false, domains: [] }.
import { NOT_CONFIGURED, checkDomains, cleanNames, isConfigured, reply, type FnContext } from "./_shared.ts";

export const onRequestGet = async ({ request, env }: FnContext): Promise<Response> => {
  if (!isConfigured(env)) return reply(NOT_CONFIGURED, "public, max-age=60");
  const names = cleanNames(new URL(request.url).searchParams.get("domains"));
  if (names.length === 0) return reply({ configured: true, domains: [], invalid: true }, "public, max-age=60");
  const found = await checkDomains(env, names);
  const domains = found ?? [];
  return reply({ configured: true, domains }, domains.length ? "public, max-age=300" : "no-store");
};
