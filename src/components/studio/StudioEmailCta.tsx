"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { Mail, ShieldCheck } from "lucide-react";
import { STUDIO_TEMPLATES } from "@/lib/studio/core";
import { industryLabel } from "@/lib/studio/catalog";
import { getDict, type LocaleCode } from "@/lib/studio/i18n";
import { siteConfig } from "@/data/site-config";
import { COMPANY_KEY, sanitizeCompany } from "@/lib/studio/company";

// Launch CTA: the public candidate takes enquiries by ordinary email. There is
// no form and no backend on this build, so nothing is posted, stored or
// promised automatically. The subject is prefilled with the template the
// visitor picked on the landing page (?template=...), resolved on the client
// because static exports have no server searchParams.
const noop = () => () => {};
// Client-only reads through useSyncExternalStore (as StudioFeed does): the
// server snapshot is "" so the static HTML and the first client render agree,
// and no state is set from inside an effect.
function readTemplateSlug(): string {
  try {
    return new URLSearchParams(window.location.search).get("template") ?? "";
  } catch {
    return "";
  }
}
function readCompany(): string {
  try {
    // Company name typed in the template feed (session only, never sent anywhere).
    return sanitizeCompany(window.sessionStorage.getItem(COMPANY_KEY));
  } catch {
    return "";
  }
}

export function StudioEmailCta({ locale, privacyHref }: { locale: LocaleCode; privacyHref: string }) {
  const t = getDict(locale);
  const email = siteConfig.contact.email;
  const slug = useSyncExternalStore(noop, readTemplateSlug, () => "");
  const template = STUDIO_TEMPLATES.find((x) => x.slug === slug);
  const industry = template?.industryEn ?? null; // English: the subject is read by the Studio inbox
  const industryShown = template ? industryLabel(t, template.slug) : null;
  const company = useSyncExternalStore(noop, readCompany, () => "") || null;

  const subject = ["Studio preview request", industry, company].filter(Boolean).join(" - ");
  const href = `mailto:${email}?subject=${encodeURIComponent(subject)}`;

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6 sm:p-8">
      <p className="text-lg leading-relaxed text-gray-800">{t.mailSend}</p>
      {industry && (
        <p className="mt-3 text-sm text-gray-600">
          {t.fTemplate}: <strong>{industryShown}</strong>
        </p>
      )}
      <a
        href={href}
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#0c1f1a] px-6 py-3.5 text-base font-bold text-white transition-colors hover:bg-[#143129]"
      >
        <Mail className="h-5 w-5" /> {t.mailCta}
      </a>
      <p className="mt-4 text-sm">
        <a href={href} dir="ltr" className="font-semibold text-emerald-800 underline underline-offset-4">{email}</a>
      </p>
      <p className="mt-6 flex items-start gap-2 text-sm font-semibold text-amber-900">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" /> {t.mailNever}
      </p>
      <p className="mt-4 text-sm leading-relaxed text-gray-500">{t.mailNote}</p>
      <p className="mt-4 text-sm">
        <Link href={privacyHref} className="font-semibold text-emerald-800 underline underline-offset-4">{t.privTitle}</Link>
      </p>
    </div>
  );
}
