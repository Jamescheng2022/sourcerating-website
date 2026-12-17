import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTemplate, STUDIO_TEMPLATES } from "@/lib/studio/core";
import { getDict, isLocale, LOCALES, type LocaleCode } from "@/lib/studio/i18n";
import { getDemoContent } from "@/lib/studio/demo-i18n";
import { LegacyToV2 } from "@/components/studio/LegacyToV2";
import { STUDIO_V2_ONLY } from "@/lib/studio/preview-mode";
import { DemoSite, type DemoSection } from "@/components/studio/DemoSite";
import "../../../studio.css";

const SECTIONS = ["", "products", "services", "contact"] as const;

export function generateStaticParams() {
  return LOCALES.flatMap((l) =>
    STUDIO_TEMPLATES.flatMap((t) => [
      { locale: l.code, path: [t.slug] },
      { locale: l.code, path: [t.slug, "products"] },
      { locale: l.code, path: [t.slug, "services"] },
      { locale: l.code, path: [t.slug, "contact"] },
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
    title: { absolute: `${tpl.demoCompany.replace(" (demo)", "")} (${dict.demoWord})${sectionLabel ? ` - ${sectionLabel}` : ""} | SourceRating Studio` },
    description: content.tagline,
    robots: { index: false, follow: false },
    openGraph: { images: [tpl.image] },
  };
}

export default async function LocalizedDemoPage({ params }: { params: Promise<{ locale: string; path: string[] }> }) {
  const { locale, path } = await params;
  if (!isLocale(locale)) notFound();
  const tpl = getTemplate(path[0] || "");
  const section = (path[1] || "") as DemoSection;
  if (!tpl || !(SECTIONS as readonly string[]).includes(section) || path.length > 2) notFound();
  if (STUDIO_V2_ONLY) return <LegacyToV2 locale={locale as LocaleCode} rest={["demo", ...path]} />;
  return <DemoSite tpl={tpl} section={section} locale={locale as LocaleCode} prefix={`/studio/${locale}`} />;
}
