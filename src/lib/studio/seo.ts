import type { Metadata } from "next";
import { siteConfig } from "@/data/site-config";

// The static export (STUDIO_STATIC_EXPORT) is only ever deployed to the staging
// Worker and the isolated `sr-studio-preview` Pages project. Its pages must not
// tell search engines that a `www.sourcerating.com/studio/...` URL is the
// canonical one: that URL does not exist in production yet, and a canonical /
// hreflang cluster would point preview signals at it. Production-mode builds
// keep the canonical and hreflang metadata for the day Studio is released.
export const STUDIO_PREVIEW_BUILD = process.env.STUDIO_STATIC_EXPORT === "true";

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
