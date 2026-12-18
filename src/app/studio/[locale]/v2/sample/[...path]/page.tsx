import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { industryLabel } from "@/lib/studio/catalog";
import { getTemplate, STUDIO_TEMPLATES } from "@/lib/studio/core";
import { getDict, isLocale, LOCALES, type LocaleCode } from "@/lib/studio/i18n";
import { getDemoContent } from "@/lib/studio/demo-i18n";
import { DemoSite, type DemoSection } from "@/components/studio/DemoSite";
import { LEGACY_DEMO_SECTIONS } from "@/lib/studio/v2";
import "../../../../studio.css";

// The full sample site of a template, as a sub-page of the v2 experience. Same
// fictional company and pages as the classic /demo route, but every link stays
// inside v2: Home, Products, Services and Contact are sub-pages here, and the
// enquiry, credits, privacy and exit links open the v2 views.
const SECTIONS = ["", ...LEGACY_DEMO_SECTIONS] as const;

export function generateStaticParams() {
  return LOCALES.flatMap((l) =>
    STUDIO_TEMPLATES.flatMap((t) => [
      { locale: l.code, path: [t.slug] },
      ...LEGACY_DEMO_SECTIONS.map((section) => ({ locale: l.code, path: [t.slug, section] })),
    ]),
  );
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; path: string[] }> }): Promise<Metadata> {
  const { locale, path } = await params;
  if (!isLocale(locale)) return { robots: { index: false, follow: false } };
  const tpl = getTemplate(path[0] || "");
  if (!tpl) return { robots: { index: false, follow: false } };
  const dict = getDict(locale);
  const content = getDemoContent(locale as LocaleCode, tpl.slug);
  const sectionLabel = path[1] === "products" ? dict.dProducts : path[1] === "services" ? dict.dServices : path[1] === "contact" ? dict.dContact : "";
  return {
    // The tab names the industry, not the fictional company: a visitor who typed their own name
    // must not find another company's in the title.
    title: { absolute: `${industryLabel(dict, tpl.slug)} (${dict.demoWord})${sectionLabel ? ` - ${sectionLabel}` : ""} | SourceRating Studio` },
    description: content.tagline,
    robots: { index: false, follow: false },
    openGraph: { images: [tpl.image] },
  };
}

export default async function V2SamplePage({ params }: { params: Promise<{ locale: string; path: string[] }> }) {
  const { locale, path } = await params;
  if (!isLocale(locale)) notFound();
  const tpl = getTemplate(path[0] || "");
  const section = (path[1] || "") as DemoSection;
  if (!tpl || !(SECTIONS as readonly string[]).includes(section) || path.length > 2) notFound();
  return <DemoSite tpl={tpl} section={section} locale={locale as LocaleCode} prefix={`/studio/${locale}`} v2 />;
}
