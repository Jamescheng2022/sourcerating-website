import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StudioV2 } from "@/components/studio/v2/StudioV2";
import { getExt } from "@/lib/studio/ext-i18n";
import { getGrowth } from "@/lib/studio/growth-i18n";
import { isLocale, LOCALES, type LocaleCode } from "@/lib/studio/i18n";
import { studioAlternates, studioLanguageAlternates } from "@/lib/studio/seo";
import { v2Path } from "@/lib/studio/v2";
import "../../studio.css";
import "../../v2.css";

// An independent experience route: the classic /studio/{locale} page and every
// other Studio route stay exactly as they are. Not indexed until the owner
// approves a release.
export function generateStaticParams() {
  return LOCALES.map((l) => ({ locale: l.code }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const ext = getExt(locale);
  return {
    title: { absolute: `${ext.feedTitle} · SourceRating Studio` },
    description: getGrowth(locale).feedLead,
    robots: { index: false, follow: false },
    alternates: studioAlternates(v2Path(locale), studioLanguageAlternates(LOCALES, "/v2")),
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
