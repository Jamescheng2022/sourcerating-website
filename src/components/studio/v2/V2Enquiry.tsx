"use client";

import { Suspense } from "react";
import { Mail, ShieldCheck } from "lucide-react";
import { COMPANY_MAX } from "@/lib/studio/company";
import type { LocaleCode } from "@/lib/studio/i18n";
import { StudioRequestForm } from "../StudioRequestForm";
import type { V2Card, V2Copy } from "./types";

// The enquiry as a view of the v2 page. The public launch build takes enquiries
// by ordinary email: nothing is posted or stored here, the button opens the
// visitor's mail app with a subject naming the template and company. The staging
// build keeps the working form. The privacy notice is another v2 view.
export function V2Enquiry({
  locale,
  cards,
  slug,
  onSlug,
  company,
  onCompany,
  copy,
  companyLabel,
  companyPh,
  email,
  manualIntake,
  onPrivacy,
}: {
  locale: LocaleCode;
  cards: V2Card[];
  slug: string;
  onSlug: (slug: string) => void;
  company: string;
  onCompany: (value: string) => void;
  copy: V2Copy["enquiry"];
  companyLabel: string;
  companyPh: string;
  email: string;
  manualIntake: boolean;
  onPrivacy: () => void;
}) {
  const chosen = cards.find((c) => c.slug === slug) ?? cards[0];
  // The subject is read by the Studio inbox, so the industry is the English name.
  const subject = ["Studio preview request", chosen.industryEn, company.trim()].filter(Boolean).join(" - ");
  const href = `mailto:${email}?subject=${encodeURIComponent(subject)}`;

  return (
    <div className="v2-enq">
      <p className="v2-enq-lead">{copy.lead}</p>

      <div className="v2-field" role="group" aria-label={copy.template}>
        <span>{copy.template}</span>
        <div className="v2-enq-tpls">
          {cards.map((c) => (
            <button key={c.slug} type="button" className="v2-enq-tpl" aria-pressed={c.slug === chosen.slug} onClick={() => onSlug(c.slug)}>
              {c.title}
            </button>
          ))}
        </div>
      </div>

      <label className="v2-field v2-company">
        <span>{companyLabel}</span>
        <input type="text" value={company} onChange={(e) => onCompany(e.target.value)} placeholder={companyPh} autoComplete="organization" maxLength={COMPANY_MAX} dir="auto" />
      </label>

      {manualIntake ? (
        <>
          <a href={href} className="v2-btn v2-btn-primary v2-enq-cta">
            <Mail size={18} aria-hidden="true" />
            {copy.cta}
          </a>
          <p className="v2-enq-addr"><a href={href} dir="ltr">{email}</a></p>
        </>
      ) : (
        <div className="v2-enq-form">
          <Suspense fallback={null}>
            <StudioRequestForm locale={locale} initialTemplate={chosen.slug} privacyHref="#privacy" />
          </Suspense>
        </div>
      )}

      <p className="v2-enq-never">
        <ShieldCheck size={18} aria-hidden="true" />
        <span>{copy.never}</span>
      </p>
      <p className="v2-fine">{copy.note}</p>
      <button type="button" className="v2-enq-privacy" onClick={onPrivacy}>{copy.privacy}</button>
    </div>
  );
}
