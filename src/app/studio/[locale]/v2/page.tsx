import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StudioV2 } from "@/components/studio/v2/StudioV2";
import { getExt } from "@/lib/studio/ext-i18n";
import { getGrowth } from "@/lib/studio/growth-i18n";
import { isLocale, LOCALES, type LocaleCode } from "@/lib/studio/i18n";
import { STUDIO_PREVIEW_BUILD, studioAbsoluteUrl, studioAlternates, studioLanguageAlternates } from "@/lib/studio/seo";
import { v2Path } from "@/lib/studio/v2";
import { siteConfig } from "@/data/site-config";
import "../../studio.css";
import "../../v2.css";

// The main V2 entry is indexable in production under the layered release
// policy. Static previews stay noindex through STUDIO_PREVIEW_BUILD, and the
// interactive sample pages keep their own noindex metadata.
export function generateStaticParams() {
  return LOCALES.map((l) => ({ locale: l.code }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const ext = getExt(locale);
  const title = `${ext.feedTitle} · SourceRating Studio`;
  const description = getGrowth(locale).feedLead;
  const path = v2Path(locale);
  return {
    title: { absolute: title },
    description,
    robots: { index: !STUDIO_PREVIEW_BUILD, follow: !STUDIO_PREVIEW_BUILD },
    alternates: studioAlternates(path, studioLanguageAlternates(LOCALES, "/v2")),
    openGraph: {
      type: "website",
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      url: studioAbsoluteUrl(path),
      title,
      description,
      images: [{ url: "/brand/og-default.png", width: 1200, height: 630, alt: siteConfig.name }],
    },
    twitter: { card: "summary_large_image", title, description, images: ["/brand/og-default.png"] },
  };
}

export default async function StudioV2Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <>
      <style>{"html{background:#f6f4ef}"}</style>
      <StudioV2 locale={locale as LocaleCode} />
    </>
  );
}
