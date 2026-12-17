import { Suspense } from "react";
import Link from "next/link";
import { LegacyToV2 } from "@/components/studio/LegacyToV2";
import { STUDIO_V2_ONLY } from "@/lib/studio/preview-mode";
import { StudioRequestForm } from "@/components/studio/StudioRequestForm";
import { StudioEmailCta } from "@/components/studio/StudioEmailCta";
import { LocaleSwitcher } from "@/components/studio/LocaleSwitcher";
import { getDict } from "@/lib/studio/i18n";
import { generatePageMetadata } from "@/lib/metadata";
import "../studio.css";

// Launch candidate: the public build takes enquiries by email only. The
// staging Worker build keeps the functional form for its private tests.
const MANUAL_INTAKE = process.env.NEXT_PUBLIC_STUDIO_MANUAL_INTAKE === "1";

export const metadata = generatePageMetadata({
  title: "Get a free website preview - SourceRating Studio",
  description:
    "Email your company name, logo, profile, photos and product list. We reply personally with a free private preview. No login, no upfront payment. Never send passwords.",
  path: "/studio/request",
  noIndex: true,
  keywords: ["free website preview", "B2B website request", "factory website preview"],
});

export default function StudioRequestPage() {
  if (STUDIO_V2_ONLY) return <LegacyToV2 locale="en" rest={["request"]} />;
  const dict = getDict("en");
  return (
    <div className="ws-page ws-studio" style={{ background: "#f6f5f1" }}>
      <header className="st-nav">
        <div className="st-nav-in">
          <Link href="/studio/en" className="st-logo"><span className="st-logo-mark">S.</span><span className="st-logo-word">SourceRating <span>Studio</span></span></Link>
          <span style={{ flex: 1 }} />
          <LocaleSwitcher locale="en" searchLabel={dict.langSearch} selectLabel={dict.langSelect} />
          <Link href="/studio/request" className="st-nav-cta">{dict.navCta}</Link>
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
          <StudioEmailCta locale="en" privacyHref="/studio/en/privacy" />
        ) : (
          <Suspense fallback={null}>
            <StudioRequestForm locale="en" privacyHref="/studio/en/privacy" />
          </Suspense>
        )}
      </section>
    </div>
  );
}
