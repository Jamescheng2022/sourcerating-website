import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDict, isLocale, LOCALES, type LocaleCode } from "@/lib/studio/i18n";
import { PrivacyPage } from "@/components/studio/InfoPages";
import { siteConfig } from "@/data/site-config";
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
    alternates: { canonical: `${siteConfig.url}/studio/${locale}/privacy` },
    robots: { index: false, follow: false },
  };
}

export default async function LocalizedPrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <PrivacyPage locale={locale as LocaleCode} />;
}
