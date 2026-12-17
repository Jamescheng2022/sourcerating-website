"use client";

import { Suspense } from "react";
import { Mail, ShieldCheck } from "lucide-react";
import { COMPANY_MAX } from "@/lib/studio/company";
import type { ExtDict } from "@/lib/studio/ext-i18n";
import type { LocaleCode } from "@/lib/studio/i18n";
import { formatMoney, getMarket } from "@/lib/studio/markets";
import type { PickDict } from "@/lib/studio/pick-i18n";
import { V2_PLANS, enquiryMailto, togglePlan, type V2Extra, type V2Plan } from "@/lib/studio/v2";
import { useStudioMarket } from "../StudioPricing";
import { StudioRequestForm } from "../StudioRequestForm";
import type { V2Card, V2Copy } from "./types";
import { V2Extras } from "./V2Extras";

// The enquiry as a view of the v2 page. The public launch build takes enquiries
// by ordinary email: nothing is posted or stored here, the button opens the
// visitor's mail app with a subject and body naming the template, the company and
// the plan chosen in the pricing view (changeable here). The staging
// build keeps the working form. The privacy notice is another v2 view.
export function V2Enquiry({
  locale,
  cards,
  ext,
  planTitle,
  planNames,
  plan,
  onPlan,
  pick,
  extras,
  onExtras,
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
  ext: ExtDict;
  planTitle: string;
  planNames: Record<V2Plan, string>;
  plan: V2Plan | null;
  onPlan: (plan: V2Plan | null) => void;
  pick: PickDict;
  extras: readonly V2Extra[];
  onExtras: (next: V2Extra[]) => void;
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
  const { code } = useStudioMarket(locale);
  const market = getMarket(code);
  const localNames: Record<V2Plan, string> = { launch: ext.pk1, export: ext.pk2, global: ext.pk3, maintenance: ext.pkM };
  // The mail is read by the Studio inbox, so the industry and the plan are English names.
  const href = enquiryMailto({
    email,
    industryEn: chosen.industryEn,
    company,
    plan: plan
      ? {
          name: planNames[plan],
          price: `from ${formatMoney(plan === "maintenance" ? market.maintenance : market.prices[plan], market.currency)}${plan === "maintenance" ? " / year" : ""}`,
          market: market.code,
        }
      : null,
    extras,
  });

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

      {manualIntake && (
        <div className="v2-field" role="group" aria-label={planTitle}>
          <span>{planTitle}</span>
          <div className="v2-enq-tpls">
            {V2_PLANS.map((key) => (
              <button key={key} type="button" className="v2-enq-tpl" data-plan={key} aria-pressed={plan === key} onClick={() => onPlan(togglePlan(plan, key))}>
                {localNames[key]}
              </button>
            ))}
          </div>
        </div>
      )}

      {manualIntake && <V2Extras pick={pick} extras={extras} onExtras={onExtras} templateTitle={chosen.title} />}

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
