import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDict, isLocale, LOCALES, type LocaleCode } from "@/lib/studio/i18n";
import { LegacyToV2 } from "@/components/studio/LegacyToV2";
import { STUDIO_V2_ONLY } from "@/lib/studio/preview-mode";
import { PrivacyPage } from "@/components/studio/InfoPages";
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
    title: { absolute: dict.privTitle },
    description: dict.privIntro,
    alternates: studioAlternates(`/studio/${locale}/privacy`),
    robots: { index: false, follow: false },
  };
}

export default async function LocalizedPrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  if (STUDIO_V2_ONLY) return <LegacyToV2 locale={locale as LocaleCode} rest={["privacy"]} />;
  return <PrivacyPage locale={locale as LocaleCode} />;
}
