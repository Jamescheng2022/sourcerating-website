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
