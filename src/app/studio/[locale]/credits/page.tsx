import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDict, isLocale, LOCALES, type LocaleCode } from "@/lib/studio/i18n";
import { LegacyToV2 } from "@/components/studio/LegacyToV2";
import { STUDIO_V2_ONLY } from "@/lib/studio/preview-mode";
import { CreditsPage } from "@/components/studio/InfoPages";
import { studioAlternates } from "@/lib/studio/seo";
import "../../studio.css";

export function generateStaticParams() {
  return LOCALES.map((l) => ({ locale: l.code }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDict(locale);
  return {
    title: { absolute: dict.creditsTitle },
    description: dict.creditsIntro,
    alternates: studioAlternates(`/studio/${locale}/credits`),
    robots: { index: false, follow: false },
  };
}

export default async function LocalizedCreditsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  if (STUDIO_V2_ONLY) return <LegacyToV2 locale={locale as LocaleCode} rest={["credits"]} />;
  return <CreditsPage locale={locale as LocaleCode} />;
}
