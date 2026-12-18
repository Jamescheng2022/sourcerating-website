import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDict, isLocale, LOCALES, type LocaleCode } from "@/lib/studio/i18n";
import { LegacyToV2 } from "@/components/studio/LegacyToV2";
import { STUDIO_V2_ONLY } from "@/lib/studio/preview-mode";
import { StudioLanding } from "@/components/studio/StudioLanding";
import { siteConfig } from "@/data/site-config";
import { studioAbsoluteUrl, studioAlternates, studioLanguageAlternates } from "@/lib/studio/seo";
import "../studio.css";

export function generateStaticParams() {
  return LOCALES.map((l) => ({ locale: l.code }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDict(locale);
  return {
    title: { absolute: dict.metaTitle },
    description: dict.metaDesc,
    alternates: studioAlternates(`/studio/${locale}`, studioLanguageAlternates(LOCALES)),
    openGraph: {
      title: dict.metaTitle,
      description: dict.metaDesc,
      url: studioAbsoluteUrl(`/studio/${locale}`),
      siteName: siteConfig.name,
      type: "website",
      images: [{ url: "/images/blog/bolted-joint-bridge-structural-steel-desktop.jpg", width: 1200, height: 800, alt: dict.metaTitle }],
    },
  };
}

export default async function LocalizedStudioPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  // The isolated preview shows v2 only; the classic landing stays in the repository.
  if (STUDIO_V2_ONLY) return <LegacyToV2 locale={locale as LocaleCode} rest={[]} />;
  return <StudioLanding locale={locale as LocaleCode} />;
}
