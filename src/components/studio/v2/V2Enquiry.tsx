"use client";

import { Suspense, useState } from "react";
import { Mail, ShieldCheck } from "lucide-react";
import { enquiryMailto, type CartState } from "@/lib/studio/cart";
import type { CartDict } from "@/lib/studio/cart-i18n";
import type { StyleTag } from "@/lib/studio/catalog";
import { COMPANY_MAX } from "@/lib/studio/company";
import type { LocaleCode } from "@/lib/studio/i18n";
import { getQuoteChoice, OTHER_TEMPLATE } from "@/lib/studio/quote-choice-i18n";
import { STUDIO_WHATSAPP, WHATSAPP_LABEL, whatsappHref } from "@/lib/studio/contact-channels";
import { StudioRequestForm } from "../StudioRequestForm";
import { CartLines } from "./V2Cart";
import type { V2Card, V2Copy } from "./types";

// The enquiry as a view of the v2 page. The public launch build takes enquiries
// by ordinary email: nothing is posted or stored here, the button opens the
// visitor's mail app. The free preview asks for three things (company, a way to
// reach the visitor, a template) and names no price. The written-quote request,
// opened from the price view, also reads back every choice and the estimate.
// The staging build keeps the working form. The privacy notice is another v2 view.
export function V2Enquiry({
  locale,
  cards,
  dict,
  cart,
  quote,
  onEditCart,
  styleNamesEn,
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
  dict: CartDict;
  cart: CartState;
  quote: boolean;
  onEditCart: () => void;
  styleNamesEn: Record<StyleTag, string>;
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
  const quoteChoice = getQuoteChoice(locale);
  const chosen = cards.find((c) => c.slug === slug);
  const selectedSlug = chosen?.slug ?? OTHER_TEMPLATE;
  const industryEn = chosen?.industryEn ?? "Other industry / Not sure yet";
  const [contact, setContact] = useState("");
  // The mail is read by the Studio inbox, so the industry, the style and every line are English.
  const href = enquiryMailto({
    email,
    industryEn,
    company,
    contact,
    cart: quote ? cart : null,
    locale,
    styleEn: cart.styleTag ? styleNamesEn[cart.styleTag as StyleTag] ?? "" : "",
  });

  return (
    <div className="v2-enq">
      <p className="v2-enq-lead">{copy.lead}</p>

      <label className="v2-field v2-company">
        <span>{companyLabel}</span>
        <input type="text" value={company} onChange={(e) => onCompany(e.target.value)} placeholder={companyPh} autoComplete="organization" maxLength={COMPANY_MAX} dir="auto" />
      </label>

      {manualIntake && (
        <label className="v2-field">
          <span>{copy.contact}</span>
          <input type="text" value={contact} onChange={(e) => setContact(e.target.value.slice(0, 80))} autoComplete="email" dir="auto" data-enquiry-contact="" />
        </label>
      )}

      <label className="v2-field">
        <span>{quoteChoice.label}</span>
        <select value={selectedSlug} onChange={(e) => onSlug(e.target.value)} data-enquiry-template="">
          {cards.map((c) => (
            <option key={c.slug} value={c.slug}>{c.title}</option>
          ))}
          <option value={OTHER_TEMPLATE}>{quoteChoice.other}</option>
        </select>
        <span className="v2-field-hint">{quoteChoice.hint}</span>
      </label>

      {manualIntake && quote && (
        <div className="v2-enq-cart">
          <CartLines cart={cart} dict={dict} />
          <button type="button" className="v2-btn v2-enq-edit" onClick={onEditCart} aria-haspopup="dialog">
            {dict.editSel}
          </button>
        </div>
      )}

      {manualIntake ? (
        <>
          <a href={href} className="v2-btn v2-btn-primary v2-enq-cta">
            <Mail size={18} aria-hidden="true" />
            {copy.cta}
          </a>
          <p className="v2-enq-addr"><a href={href} dir="ltr">{email}</a></p>
          {STUDIO_WHATSAPP && (
            <p className="v2-enq-addr"><a data-whatsapp="" dir="ltr" href={whatsappHref(STUDIO_WHATSAPP)} target="_blank" rel="noreferrer">{WHATSAPP_LABEL}</a></p>
          )}
        </>
      ) : (
        <div className="v2-enq-form">
          <Suspense fallback={null}>
            <StudioRequestForm locale={locale} initialTemplate={selectedSlug} privacyHref="#privacy" />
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
