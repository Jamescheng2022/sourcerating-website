import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDict, isLocale, LOCALES, type LocaleCode } from "@/lib/studio/i18n";
import { CreditsPage } from "@/components/studio/InfoPages";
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
    title: { absolute: dict.creditsTitle },
    description: dict.creditsIntro,
    alternates: { canonical: `${siteConfig.url}/studio/${locale}/credits` },
    robots: { index: false, follow: false },
  };
}

export default async function LocalizedCreditsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <CreditsPage locale={locale as LocaleCode} />;
}
