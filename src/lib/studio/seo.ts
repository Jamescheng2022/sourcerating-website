import type { Metadata } from "next";
import { siteConfig } from "@/data/site-config";

// Preview/staging static exports stay noindex and omit production Studio
// canonical/hreflang. The Cloudflare production export sets both
// STUDIO_STATIC_EXPORT and SITE_PRODUCTION_EXPORT, so it keeps the live
// indexing metadata while still using the static output format.
export const STUDIO_PREVIEW_BUILD =
  process.env.STUDIO_STATIC_EXPORT === "true" && process.env.SITE_PRODUCTION_EXPORT !== "true";

export function studioAbsoluteUrl(path: string): string | undefined {
  return STUDIO_PREVIEW_BUILD ? undefined : `${siteConfig.url}${path}`;
}

export function studioAlternates(path: string, languages?: Record<string, string>): Metadata["alternates"] {
  if (STUDIO_PREVIEW_BUILD) return undefined;
  return { canonical: `${siteConfig.url}${path}`, ...(languages ? { languages } : {}) };
}

export function studioLanguageAlternates(
  locales: ReadonlyArray<{ code: string; hreflang: string }>,
  suffix = "",
): Record<string, string> | undefined {
  if (STUDIO_PREVIEW_BUILD) return undefined;
  const languages: Record<string, string> = {};
  for (const l of locales) languages[l.hreflang] = `${siteConfig.url}/studio/${l.code}${suffix}`;
  return languages;
}
