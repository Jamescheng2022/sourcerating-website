// Pure helpers for the Studio v2 experience (/studio/{locale}/v2). Kept free of
// React and of path aliases so `node --test` can import them directly.

export const V2_SEGMENT = "v2";

export function v2Path(locale: string): string {
  return `/studio/${locale}/${V2_SEGMENT}`;
}

// The AI & Video view: the walkthrough video and what AI Smart Support will do for a
// buyer. It has its own entry in the top bar and the phone bar (there is no menu).
// Older links to the former menu drawer, or to its video / AI sections, land here.
export const V2_AI = "ai";
export const V2_AI_ALIASES = ["menu", "video", "ai-support"] as const;

// Secondary pages that used to be classic long pages. In v2 they are views of the
// same page: the privacy notice and the photo credits.
export const V2_INFO_PAGES = ["privacy", "credits"] as const;
export type V2InfoPage = (typeof V2_INFO_PAGES)[number];

export const V2_TRY_PREFIX = "try-";
export const V2_ENQUIRE = "enquire";
export const V2_PRICING = "pricing";
// Older links to the scope section now land on pricing, where the terms live.
export const V2_SCOPE_ALIAS = "scope";

// The plans a visitor can pick in the pricing view and carry into the enquiry.
export const V2_PLANS = ["launch", "export", "global", "maintenance"] as const;
export type V2Plan = (typeof V2_PLANS)[number];

export function isV2Plan(value: unknown): value is V2Plan {
  return typeof value === "string" && (V2_PLANS as readonly string[]).includes(value);
}

/** Clicking the chosen plan again clears the choice; clicking another plan switches to it. */
export function togglePlan(current: V2Plan | null, picked: V2Plan): V2Plan | null {
  return current === picked ? null : picked;
}

// Optional extras a visitor can tick next to a plan. They add no price anywhere: each
// one is quoted in writing. English names, because the Studio inbox reads the mail.
export const V2_EXTRAS = ["template", "brochure", "video", "languages"] as const;
export type V2Extra = (typeof V2_EXTRAS)[number];

export const V2_EXTRA_EN: Record<V2Extra, string> = {
  template: "Build on the chosen template",
  brochure: "Brochure / catalogue",
  video: "Promo video",
  languages: "Extra languages",
};

export function isV2Extra(value: unknown): value is V2Extra {
  return typeof value === "string" && (V2_EXTRAS as readonly string[]).includes(value);
}

/** Ticks or unticks one extra; the result keeps the fixed display order and never repeats a key. */
export function toggleExtra(current: readonly V2Extra[], key: V2Extra): V2Extra[] {
  const next = new Set(current);
  if (next.has(key)) next.delete(key);
  else next.add(key);
  return V2_EXTRAS.filter((k) => next.has(k));
}

export interface V2EnquiryMail {
  email: string;
  industryEn: string;
  company: string;
  // English plan name, the price line as shown ("from USD 1,490") and the market code.
  plan?: { name: string; price: string; market: string } | null;
  // The extras ticked in the pricing view (or the enquiry), in English via V2_EXTRA_EN.
  extras?: readonly V2Extra[];
}

/**
 * The enquiry mail. The Studio inbox reads it, so subject and body are English
 * whatever the page language is. The template and company are always named; the
 * plan, its price and the market are added when the visitor chose one.
 */
export function enquiryMailto({ email, industryEn, company, plan, extras }: V2EnquiryMail): string {
  const name = company.trim();
  const subject = ["Studio preview request", industryEn, name, plan ? `Plan ${plan.name}` : ""].filter(Boolean).join(" - ");
  const lines = [`Template: ${industryEn}`];
  if (name) lines.push(`Company: ${name}`);
  if (plan) lines.push(`Plan: ${plan.name} (${plan.price}, market ${plan.market})`);
  const picked = (extras ?? []).filter(isV2Extra);
  if (picked.length) lines.push(`Extras: ${picked.map((k) => V2_EXTRA_EN[k]).join(", ")}`);
  const body = lines.join("\r\n");
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export type V2Target =
  | { kind: "ai" }
  | { kind: "detail"; slug: string }
  | { kind: "pricing" }
  | { kind: "enquiry"; slug: string | null }
  | { kind: "info"; page: V2InfoPage };

/**
 * Maps a location hash to what should be open:
 * `#ai` (and the older `#menu`, `#video`, `#ai-support`) -> the AI & Video view,
 * `#try-<slug>` -> that template's detail sheet, `#pricing` (and the older `#scope`) -> pricing,
 * `#enquire` / `#enquire-<slug>` -> the enquiry view (for that template),
 * `#privacy` / `#credits` -> the information views. Anything else is ignored.
 */
export function parseV2Hash(hash: string, slugs: readonly string[]): V2Target | null {
  const id = hash.replace(/^#/, "");
  if (id === V2_AI || (V2_AI_ALIASES as readonly string[]).includes(id)) return { kind: "ai" };
  if (id === V2_PRICING || id === V2_SCOPE_ALIAS) return { kind: "pricing" };
  if ((V2_INFO_PAGES as readonly string[]).includes(id)) return { kind: "info", page: id as V2InfoPage };
  if (id === V2_ENQUIRE) return { kind: "enquiry", slug: null };
  if (id.startsWith(`${V2_ENQUIRE}-`)) {
    const slug = id.slice(V2_ENQUIRE.length + 1);
    return { kind: "enquiry", slug: slugs.includes(slug) ? slug : null };
  }
  if (id.startsWith(V2_TRY_PREFIX)) {
    const slug = id.slice(V2_TRY_PREFIX.length);
    if (slugs.includes(slug)) return { kind: "detail", slug };
  }
  return null;
}

export function hashFor(target: V2Target | null): string {
  if (!target) return "";
  switch (target.kind) {
    case "detail":
      return `#${V2_TRY_PREFIX}${target.slug}`;
    case "pricing":
      return `#${V2_PRICING}`;
    case "enquiry":
      return target.slug ? `#${V2_ENQUIRE}-${target.slug}` : `#${V2_ENQUIRE}`;
    case "info":
      return `#${target.page}`;
    default:
      return `#${V2_AI}`;
  }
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

// ---- Full sample (a v2 sub-page) ---------------------------------------------

/** The full sample site of a template, as a sub-page of v2 (not the classic /demo route). */
export function v2SamplePath(locale: string, slug: string, section = ""): string {
  return `${v2Path(locale)}/sample/${slug}${section ? `/${section}` : ""}`;
}

// ---- Classic routes -> v2 --------------------------------------------------
// In the isolated preview the classic long pages are not served. Each classic
// route hands over to its v2 counterpart, so an old link, a bookmark or a
// shared URL still lands on the new experience.

export const LEGACY_DEMO_SECTIONS = ["products", "services", "contact"] as const;

/**
 * Where a classic Studio route goes in v2. `rest` is the route below
 * `/studio/{locale}` (empty for the landing, `["request"]`, `["demo", slug, "products"]`).
 * `template` is the classic request page's `?template=`.
 */
export function legacyToV2Href(locale: string, rest: readonly string[], slugs: readonly string[], template?: string | null): string {
  const [head, slug, section] = rest;
  switch (head) {
    case "request":
      return v2Path(locale) + hashFor({ kind: "enquiry", slug: template && slugs.includes(template) ? template : null });
    case "privacy":
    case "credits":
      return v2Path(locale) + hashFor({ kind: "info", page: head });
    case "demo":
      if (slug && slugs.includes(slug)) {
        const known = (LEGACY_DEMO_SECTIONS as readonly string[]).includes(section ?? "") ? section : "";
        return v2SamplePath(locale, slug, known);
      }
      return v2Path(locale);
    default:
      return v2Path(locale);
  }
}

// ---- Return path to the v2 preview ----------------------------------------
// Pages outside v2 that can still be reached by an old link (and, outside the
// isolated preview, the classic pages) remember `?from=v2`, so the visitor can
// get back to the v2 preview instead of stranding on a long page.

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

// ---- Viewport tiers ---------------------------------------------------------
// Phone: below 600px. Mid: 600-1023px (folded-open foldables, tablets, either
// orientation). Desktop: 1024px and up. v2.css repeats these numbers in its
// media queries; the tests keep the two in step.

export const V2_MID_MIN = 600;
export const V2_DESKTOP_MIN = 1024;
export type V2Tier = "phone" | "mid" | "desktop";

export function v2Tier(width: number): V2Tier {
  if (width >= V2_DESKTOP_MIN) return "desktop";
  return width >= V2_MID_MIN ? "mid" : "phone";
}

/** Phones only: the template sheet's picture is the tall screenshot below this width. */
export const V2_PHONE_MEDIA = `(max-width: ${V2_MID_MIN - 1}px)`;

/**
 * Media condition under which a card shows the tall (phone) screenshot: phones,
 * and portrait tablets / unfolded foldables, whose cards are tall too. Wide
 * screens and landscape get the wide screenshot, which matches the card's
 * wide image ratio in v2.css.
 */
export const V2_TALL_IMAGE_MEDIA = `(max-width: ${V2_MID_MIN - 1}px), (max-width: ${V2_DESKTOP_MIN - 1}px) and (orientation: portrait)`;

/** The `scrollLeft` change that puts a slide's centre on the deck's centre (positive moves content left). */
export function centreDelta(slideLeft: number, slideWidth: number, deckLeft: number, deckWidth: number): number {
  return slideLeft + slideWidth / 2 - (deckLeft + deckWidth / 2);
}

/** True when a resize changed the deck's width enough that the active card must be re-centred. */
export function needsRecentre(previousWidth: number, width: number): boolean {
  return previousWidth > 0 && Math.abs(width - previousWidth) >= 1;
}
