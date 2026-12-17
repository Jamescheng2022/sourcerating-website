import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { LegacyToV2 } from "@/components/studio/LegacyToV2";
import { STUDIO_V2_ONLY } from "@/lib/studio/preview-mode";
import { StudioRequestForm } from "@/components/studio/StudioRequestForm";
import { StudioEmailCta } from "@/components/studio/StudioEmailCta";
import { LocaleSwitcher } from "@/components/studio/LocaleSwitcher";
import { V2ReturnBar } from "@/components/studio/v2/V2Return";
import { getGrowth } from "@/lib/studio/growth-i18n";
import { getDict, isLocale, LOCALES, localeDir, type LocaleCode } from "@/lib/studio/i18n";
import { studioAlternates, studioLanguageAlternates } from "@/lib/studio/seo";
import "../../studio.css";

// Launch candidate: the public build takes enquiries by email only. The
// staging Worker build keeps the functional form for its private tests.
const MANUAL_INTAKE = process.env.NEXT_PUBLIC_STUDIO_MANUAL_INTAKE === "1";

export function generateStaticParams() {
  return LOCALES.map((l) => ({ locale: l.code }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDict(locale);
  return {
    title: { absolute: dict.fTitle },
    description: dict.fSub,
    alternates: studioAlternates(`/studio/${locale}/request`, studioLanguageAlternates(LOCALES, "/request")),
  };
}

export default async function LocalizedRequestPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const code = locale as LocaleCode;
  if (STUDIO_V2_ONLY) return <LegacyToV2 locale={code} rest={["request"]} />;
  const dict = getDict(code);
  // `?template=` is resolved in StudioRequestForm on the client: this page is
  // prerendered for the static export, where server searchParams are not
  // available. The form still preselects from the URL and the saved draft.
  return (
    <div className="ws-page ws-studio" dir={localeDir(code)} lang={code} style={{ background: "#f6f5f1" }}>
      <V2ReturnBar locale={code} label={getGrowth(code).v2Back} />
      <header className="st-nav">
        <div className="st-nav-in">
          <Link href={`/studio/${code}`} className="st-logo"><span className="st-logo-mark">S.</span><span className="st-logo-word">SourceRating <span>Studio</span></span></Link>
          <span style={{ flex: 1 }} />
          <LocaleSwitcher locale={code} searchLabel={dict.langSearch} selectLabel={dict.langSelect} />
          <Link href={`/studio/${code}/request`} className="st-nav-cta">{dict.navCta}</Link>
        </div>
      </header>
      <section className="border-b border-gray-200 bg-[#f7f8f5] pb-12 pt-12 sm:pt-16">
        <div className="mx-auto max-w-3xl px-5">
          <p className="text-sm font-bold uppercase tracking-wide text-emerald-800">SourceRating Studio</p>
          <h1 className="mt-3 text-4xl font-black leading-tight sm:text-5xl">{dict.fTitle}</h1>
          <p className="mt-4 text-lg leading-relaxed text-gray-600">{dict.fSub}</p>
        </div>
      </section>
      <section className="mx-auto max-w-3xl px-5 py-12">
        {MANUAL_INTAKE ? (
          <StudioEmailCta locale={code} privacyHref={`/studio/${code}/privacy`} />
        ) : (
          <Suspense fallback={null}>
            <StudioRequestForm locale={code} privacyHref={`/studio/${code}/privacy`} />
          </Suspense>
        )}
      </section>
    </div>
  );
}
