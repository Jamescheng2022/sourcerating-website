// Pure helpers for the Studio v2 experience (/studio/{locale}/v2). Kept free of
// React and of path aliases so `node --test` can import them directly.

export const V2_SEGMENT = "v2";

export function v2Path(locale: string): string {
  return `/studio/${locale}/${V2_SEGMENT}`;
}

// Sections of the menu drawer. Each one can be opened by a hash link.
export const V2_SECTIONS = ["scope", "ai-support", "video"] as const;
export type V2Section = (typeof V2_SECTIONS)[number];

export const V2_TRY_PREFIX = "try-";

export type V2Target =
  | { kind: "menu"; section: V2Section | null }
  | { kind: "detail"; slug: string };

/**
 * Maps a location hash to what should be open:
 * `#menu`, `#scope`, `#ai-support`, `#video` -> the menu drawer (section open),
 * `#try-<slug>` -> that template's detail sheet. Anything else is ignored.
 */
export function parseV2Hash(hash: string, slugs: readonly string[]): V2Target | null {
  const id = hash.replace(/^#/, "");
  if (id === "menu") return { kind: "menu", section: null };
  if ((V2_SECTIONS as readonly string[]).includes(id)) return { kind: "menu", section: id as V2Section };
  if (id.startsWith(V2_TRY_PREFIX)) {
    const slug = id.slice(V2_TRY_PREFIX.length);
    if (slugs.includes(slug)) return { kind: "detail", slug };
  }
  return null;
}

export function hashFor(target: V2Target | null): string {
  if (!target) return "";
  if (target.kind === "detail") return `#${V2_TRY_PREFIX}${target.slug}`;
  return `#${target.section ?? "menu"}`;
}

/** True when the hash is one this page manages, so closing may clear it. */
export function isV2Hash(hash: string, slugs: readonly string[]): boolean {
  return parseV2Hash(hash, slugs) !== null;
}

/** Index after moving `delta` places, clamped to the deck (no wrap-around). */
export function stepIndex(index: number, delta: number, count: number): number {
  if (count <= 0) return 0;
  return Math.min(count - 1, Math.max(0, index + delta));
}

// ---- Return path to the v2 preview ----------------------------------------
// Links that leave the v2 page (enquiry, full demo, privacy, credits) carry
// `?from=v2`, the template and the visitor's company name. The target page
// remembers it for the browser session, so the visitor can always get back to
// the v2 preview instead of the classic long page.

export const V2_FROM_PARAM = "from";
export const V2_FROM_VALUE = "v2";
export const V2_RETURN_KEY = "sr-studio-from-v2";

/** Adds ?from=v2 (and the company, when given) to an in-site link, keeping any other query and the #hash. */
export function withV2Context(href: string, company = ""): string {
  const hashAt = href.indexOf("#");
  const hash = hashAt >= 0 ? href.slice(hashAt) : "";
  const rest = hashAt >= 0 ? href.slice(0, hashAt) : href;
  const queryAt = rest.indexOf("?");
  const path = queryAt >= 0 ? rest.slice(0, queryAt) : rest;
  const params = new URLSearchParams(queryAt >= 0 ? rest.slice(queryAt + 1) : "");
  params.set(V2_FROM_PARAM, V2_FROM_VALUE);
  if (company) params.set("company", company);
  return `${path}?${params.toString()}${hash}`;
}

/** True when the URL says the visitor came from v2, or the session remembers it. */
export function isFromV2(search: string, stored?: string | null): boolean {
  return new URLSearchParams(search).get(V2_FROM_PARAM) === V2_FROM_VALUE || stored === "1";
}

/** Where "back to the v2 preview" goes: the v2 page, reopened on the template when it is known. */
export function v2ReturnHref(locale: string, slug: string | null | undefined, slugs: readonly string[]): string {
  const detail = slug && slugs.includes(slug) ? hashFor({ kind: "detail", slug }) : "";
  return v2Path(locale) + detail;
}

// ---- Swipe deck -------------------------------------------------------------

/** Index of the slide whose centre is closest to `mid` (ties: the earlier slide). */
export function nearestIndex(centres: readonly number[], mid: number): number {
  let best = 0;
  let bestGap = Infinity;
  centres.forEach((c, i) => {
    const gap = Math.abs(c - mid);
    if (gap < bestGap) {
      bestGap = gap;
      best = i;
    }
  });
  return best;
}

/**
 * The active slide while a programmatic scroll is under way. Until the scroll
 * settles the target stays active, so the highlight does not flicker through
 * every card the animation passes; with no pending target the measured slide wins.
 */
export function activeWhileScrolling(measured: number, pendingTarget: number | null): number {
  return pendingTarget === null ? measured : pendingTarget;
}
