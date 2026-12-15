import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { StudioRequestForm } from "@/components/studio/StudioRequestForm";
import { getDict, isLocale, LOCALES, localeDir, type LocaleCode } from "@/lib/studio/i18n";
import { siteConfig } from "@/data/site-config";
import "../../studio.css";

export function generateStaticParams() {
  return LOCALES.map((l) => ({ locale: l.code }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDict(locale);
  const languages: Record<string, string> = {};
  for (const l of LOCALES) languages[l.hreflang] = `${siteConfig.url}/studio/${l.code}/request`;
  return {
    title: { absolute: dict.fTitle },
    description: dict.fSub,
    alternates: { canonical: `${siteConfig.url}/studio/${locale}/request`, languages },
  };
}

export default async function LocalizedRequestPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ template?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const code = locale as LocaleCode;
  const dict = getDict(code);
  const { template } = await searchParams;
  return (
    <div className="ws-page ws-studio" dir={localeDir(code)} lang={code} style={{ background: "#f6f5f1" }}>
      <div className="ws-nav">
        <Link href={`/studio/${code}`} className="ws-logo">S<span>.</span><span>STUDIO</span></Link>
        <Link href={`/studio/${code}/request`} className="ws-nav-cta">{dict.navCta}</Link>
      </div>
      <section className="border-b border-gray-200 bg-[#f7f8f5] pb-12 pt-12 sm:pt-16">
        <div className="mx-auto max-w-3xl px-5">
          <p className="text-sm font-bold uppercase tracking-wide text-emerald-800">SourceRating Studio</p>
          <h1 className="mt-3 text-4xl font-black leading-tight sm:text-5xl">{dict.fTitle}</h1>
          <p className="mt-4 text-lg leading-relaxed text-gray-600">{dict.fSub}</p>
        </div>
      </section>
      <section className="mx-auto max-w-3xl px-5 py-12">
        <p className="mb-8 flex items-start gap-2 rounded-xl bg-amber-50 p-4 text-sm font-semibold text-amber-900">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" />
          {dict.fNever}
        </p>
        <StudioRequestForm locale={code} initialTemplate={template} />
      </section>
    </div>
  );
}
