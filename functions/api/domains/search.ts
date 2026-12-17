// GET /api/domains/search?q=<brand word>
// Read-only suggestions for the web address step of the Studio price configurator.
// Not configured (no CF_ACCOUNT_ID / CF_REGISTRAR_READ_TOKEN): 200 { configured: false, domains: [] }.
import { NOT_CONFIGURED, cleanKeyword, isConfigured, reply, searchDomains, type FnContext } from "./_shared.ts";

export const onRequestGet = async ({ request, env }: FnContext): Promise<Response> => {
  if (!isConfigured(env)) return reply(NOT_CONFIGURED, "public, max-age=60");
  const keyword = cleanKeyword(new URL(request.url).searchParams.get("q"));
  if (!keyword) return reply({ configured: true, domains: [], invalid: true }, "public, max-age=60");
  const found = await searchDomains(env, keyword);
  const domains = found ?? [];
  // Registrable names first, then the cheapest.
  domains.sort((a, b) => Number(b.registrable) - Number(a.registrable) || (a.firstYear ?? 1e9) - (b.firstYear ?? 1e9));
  return reply({ configured: true, query: keyword, domains: domains.slice(0, 8) }, domains.length ? "public, max-age=300" : "no-store");
};
