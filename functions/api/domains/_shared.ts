// Shared helpers for the read-only web address lookup (Cloudflare Pages Functions).
//
// READ ONLY, by design. This code may call exactly two Cloudflare Registrar endpoints:
//   GET  /accounts/{id}/registrar/domain-search   (suggestions with prices)
//   POST /accounts/{id}/registrar/domain-check    (availability and prices for named addresses)
// Both only look things up. Registering or buying an address is billable and is never
// called from here; scripts/studio/test-r24-cart-pricing.mjs fails the build if the
// registration endpoint is ever referenced in this folder.
//
// The token (CF_REGISTRAR_READ_TOKEN) is a Pages secret with the read-only Registrar scope
// and the account id (CF_ACCOUNT_ID) a Pages variable. Neither is in the repository or in
// any page. When either is missing the functions answer 200 { configured: false } so the
// page quietly falls back to a typed address, with no failed request in the console.
//
// This file has no onRequest export, so Pages does not turn it into a route.

import { isSupportedDomain, minYearsFor, normalizeDomain } from "../../../src/lib/studio/cart.ts";

export interface Env {
  CF_ACCOUNT_ID?: string;
  CF_REGISTRAR_READ_TOKEN?: string;
}

export interface FnContext {
  request: Request;
  env: Env;
}

export interface Suggestion {
  name: string;
  registrable: boolean;
  tier: string;
  currency: string;
  firstYear: number | null; // registration price per year, as the registry reports it
  renewal: number | null;
  minYears: number; // the address must be registered for at least this many years (.ai: 2)
  supported: boolean; // false: an extension we check by hand (.co.th, .cn, premium names...)
  reason: string; // why it cannot be registered, "" when it can
}

const API = "https://api.cloudflare.com/client/v4";
const TIMEOUT_MS = 6000;
const MAX_KEYWORD = 40;
const MAX_NAMES = 10;
const MAX_QUERY_LENGTH = 400;

const HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "X-Robots-Tag": "noindex, nofollow",
  "X-Content-Type-Options": "nosniff",
};

export function reply(body: unknown, cache: string): Response {
  return new Response(JSON.stringify(body), { status: 200, headers: { ...HEADERS, "Cache-Control": cache } });
}

export const NOT_CONFIGURED = { configured: false, domains: [] as Suggestion[] };

/** Credentials from the environment, or null when the live lookup is not set up. Never logged, never returned. */
function readCredentials(env: Env): { account: string; token: string } | null {
  const account = (env.CF_ACCOUNT_ID ?? "").trim();
  const token = (env.CF_REGISTRAR_READ_TOKEN ?? "").trim();
  if (!account || !token) return null;
  if (!/^[a-f0-9]{32}$/i.test(account)) return null; // a Cloudflare account id is 32 hex characters
  return { account, token };
}

/** A search word: letters, digits and hyphens, 2 to 40 characters. Anything else is refused. */
export function cleanKeyword(raw: string | null): string {
  const value = (raw ?? "").trim().toLowerCase();
  if (value.length < 2 || value.length > MAX_KEYWORD) return "";
  return /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(value) ? value : "";
}

/** Up to 10 valid addresses from a comma separated list; invalid entries are dropped. */
export function cleanNames(raw: string | null): string[] {
  if (!raw || raw.length > MAX_QUERY_LENGTH) return [];
  const seen = new Set<string>();
  for (const part of raw.split(",")) {
    const name = normalizeDomain(part);
    if (name) seen.add(name);
    if (seen.size >= MAX_NAMES) break;
  }
  return [...seen];
}

function num(value: unknown): number | null {
  const n = typeof value === "string" ? Number.parseFloat(value) : typeof value === "number" ? value : NaN;
  return Number.isFinite(n) ? n : null;
}

function toSuggestion(raw: unknown): Suggestion | null {
  if (!raw || typeof raw !== "object") return null;
  const item = raw as Record<string, unknown>;
  const name = typeof item.name === "string" ? normalizeDomain(item.name) : "";
  if (!name) return null;
  const pricing = (item.pricing && typeof item.pricing === "object" ? item.pricing : {}) as Record<string, unknown>;
  const tier = typeof item.tier === "string" ? item.tier : "standard";
  const supported = isSupportedDomain(name) && tier === "standard";
  return {
    name,
    registrable: item.registrable === true,
    tier,
    currency: typeof pricing.currency === "string" ? pricing.currency : "USD",
    firstYear: num(pricing.registration_cost),
    renewal: num(pricing.renewal_cost),
    minYears: minYearsFor(name),
    supported,
    reason: typeof item.reason === "string" ? item.reason.slice(0, 60) : "",
  };
}

function parse(payload: unknown): Suggestion[] {
  const result = (payload as { result?: { domains?: unknown } } | null)?.result;
  const list = Array.isArray(result?.domains) ? (result.domains as unknown[]) : [];
  return list.map(toSuggestion).filter((s): s is Suggestion => s !== null);
}

async function call(env: Env, build: (account: string) => { url: string; init: RequestInit }): Promise<Suggestion[] | null> {
  const creds = readCredentials(env);
  if (!creds) return null;
  const { url, init } = build(creds.account);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      ...init,
      signal: controller.signal,
      headers: { ...(init.headers as Record<string, string> | undefined), Authorization: `Bearer ${creds.token}`, Accept: "application/json" },
    });
    if (!response.ok) return [];
    return parse(await response.json());
  } catch {
    return []; // timeout, network error or unreadable answer: the page falls back to a typed address
  } finally {
    clearTimeout(timer);
  }
}

/** GET /registrar/domain-search: suggestions for a keyword. null when not configured. */
export function searchDomains(env: Env, keyword: string): Promise<Suggestion[] | null> {
  return call(env, (account) => ({
    url: `${API}/accounts/${account}/registrar/domain-search?q=${encodeURIComponent(keyword)}&limit=12`,
    init: { method: "GET" },
  }));
}

/** POST /registrar/domain-check: a lookup of named addresses (it does not register anything). null when not configured. */
export function checkDomains(env: Env, names: string[]): Promise<Suggestion[] | null> {
  return call(env, (account) => ({
    url: `${API}/accounts/${account}/registrar/domain-check`,
    init: { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ domains: names }) },
  }));
}

export function isConfigured(env: Env): boolean {
  return readCredentials(env) !== null;
}
