import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDict, isLocale, LOCALES, type LocaleCode } from "@/lib/studio/i18n";
import { StudioLanding } from "@/components/studio/StudioLanding";
import { siteConfig } from "@/data/site-config";
import "../studio.css";

export function generateStaticParams() {
  return LOCALES.map((l) => ({ locale: l.code }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDict(locale);
  const languages: Record<string, string> = {};
  for (const l of LOCALES) languages[l.hreflang] = `${siteConfig.url}/studio/${l.code}`;
  return {
    title: { absolute: dict.metaTitle },
    description: dict.metaDesc,
    alternates: { canonical: `${siteConfig.url}/studio/${locale}`, languages },
    openGraph: {
      title: dict.metaTitle,
      description: dict.metaDesc,
      url: `${siteConfig.url}/studio/${locale}`,
      siteName: siteConfig.name,
      type: "website",
      images: [{ url: "/images/hero-factory-audit.png", width: 1200, height: 630, alt: dict.metaTitle }],
    },
  };
}

export default async function LocalizedStudioPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <StudioLanding locale={locale as LocaleCode} />;
}
