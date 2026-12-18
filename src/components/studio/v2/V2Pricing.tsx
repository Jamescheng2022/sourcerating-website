"use client";

import { Check, ChevronDown, Minus, Plus } from "lucide-react";
import { MAX_EXTRA_LANGS, PRICES, clampLangs, computeCart, formatUsd, type CartState, type EmailChoice } from "@/lib/studio/cart";
import type { CartDict } from "@/lib/studio/cart-i18n";
import type { StyleTag } from "@/lib/studio/catalog";
import { CartLines } from "./V2Cart";
import { V2Domain } from "./V2Domain";

// Pricing as a view of the v2 page: one starting price, then everything the visitor can
// add, ticked or counted, with the estimate updating as they go. Every amount is USD.
// The quote button lives in the footer of the sheet (see V2Cart), so it stays in reach.
// Notes about what is separate are in one folded block at the bottom.
export function V2Pricing({
  dict,
  cart,
  onCart,
  templateTitle,
  styles,
  styleNames,
  company,
  open,
  langIncluded,
  domainSent,
}: {
  dict: CartDict;
  cart: CartState;
  onCart: (next: CartState) => void;
  templateTitle: string;
  styles: StyleTag[];
  styleNames: Record<StyleTag, string>;
  company: string;
  open: boolean;
  langIncluded: string;
  domainSent: string;
}) {
  const totals = computeCart(cart);
  const set = (patch: Partial<CartState>) => onCart({ ...cart, ...patch });
  const setCommon = (n: number) => set(clampLangs(n, cart.langRtl));
  const setRtl = (n: number) => set(clampLangs(cart.langCommon, n));
  const langTotal = cart.langCommon + cart.langRtl;
  const included = [dict.inc1, dict.inc2, dict.inc3, dict.inc4, dict.inc5, dict.inc6];
  const emailChoices: { key: EmailChoice; label: string; note?: string; price: number }[] = [
    { key: "none", label: dict.emailNone, price: 0 },
    { key: "forward", label: dict.emailForward, note: dict.emailForwardNote, price: PRICES.emailForward },
    { key: "full", label: dict.emailFull, note: dict.emailFullNote, price: PRICES.emailFull },
  ];

  const tick = (checked: boolean, name: string, label: string, price: string, note: string, onChange: () => void, unit = "") => (
    <li key={name}>
      <label className="v2-ex-item" data-extra={name}>
        <input type="checkbox" checked={checked} onChange={onChange} />
        <span className="v2-ex-box" aria-hidden="true"><Check size={15} strokeWidth={3} /></span>
        <span className="v2-ex-txt">
          <span className="v2-ex-row">
            <span>{label}</span>
            {price && (
              <span className="v2-ex-price">
                <bdi dir="ltr">{price}</bdi>
                {unit && <span className="v2-unit"> {unit}</span>}
              </span>
            )}
          </span>
          {note && <small>{note}</small>}
        </span>
      </label>
    </li>
  );

  const stepper = (name: string, label: string, price: number, value: number, canAdd: boolean, onSet: (n: number) => void) => (
    <div className="v2-step-row" data-lang={name}>
      <div className="v2-step-txt">
        <span>{label}</span>
        <span className="v2-ex-price">
          <bdi dir="ltr">+{formatUsd(price)}</bdi>
          <span className="v2-unit"> {dict.perLang}</span>
        </span>
      </div>
      <div className="v2-qty">
        <button type="button" className="v2-ic" onClick={() => onSet(value - 1)} disabled={value <= 0} aria-label={`${dict.less}: ${label}`}>
          <Minus size={18} aria-hidden="true" />
        </button>
        <output className="v2-qty-n" aria-live="polite">{value}</output>
        <button type="button" className="v2-ic" onClick={() => onSet(value + 1)} disabled={!canAdd} aria-label={`${dict.more}: ${label}`}>
          <Plus size={18} aria-hidden="true" />
        </button>
      </div>
    </div>
  );

  const showStyle = cart.brochure || cart.video;

  return (
    <div className="v2-pr v2-cart">
      <section className="v2-base" aria-labelledby="v2-base-t">
        <div className="v2-base-head">
          <h3 id="v2-base-t">{dict.baseName}</h3>
          <span className="v2-base-price"><bdi dir="ltr" data-base-price="">{formatUsd(PRICES.base)}</bdi></span>
        </div>
        <p className="v2-base-note">{dict.baseNote}</p>
        <ul className="v2-checks">
          {included.map((item) => (
            <li key={item}><Check size={17} aria-hidden="true" className="v2-yes" /><span>{item}</span></li>
          ))}
        </ul>
      </section>

      <div className="v2-ex" role="group" aria-labelledby="v2-ex-t">
        <h3 id="v2-ex-t">{dict.addT}</h3>
        <ul className="v2-ex-list">
          {tick(cart.pages, "pages", dict.pagesName, `+${formatUsd(PRICES.pages)}`, dict.pagesNote, () => set({ pages: !cart.pages }))}

          <li className="v2-lang" data-extra="languages">
            <div className="v2-lang-head">
              <span className="v2-lang-t">{dict.langName}</span>
              <small>{dict.langNote}</small>
            </div>
            {stepper("common", dict.langCommon, PRICES.langCommon, cart.langCommon, langTotal < MAX_EXTRA_LANGS, setCommon)}
            {stepper("rtl", dict.langRtl, PRICES.langRtl, cart.langRtl, langTotal < MAX_EXTRA_LANGS, setRtl)}
            <p className="v2-fine" data-lang-included="">{langIncluded}</p>
          </li>

          {tick(cart.brochure, "brochure", dict.broName, `+${formatUsd(PRICES.brochure)}`, dict.broNote, () => set({ brochure: !cart.brochure }))}
          {tick(cart.video, "video", dict.vidName, `+${formatUsd(PRICES.video)}`, dict.vidNote, () => set({ video: !cart.video }))}
        </ul>

        {totals.bundleSaving > 0 && (
          <p className="v2-bundle" role="status" data-bundle="">
            <Check size={16} strokeWidth={3} aria-hidden="true" />
            <span>{dict.bundle}</span>
            <bdi dir="ltr">{formatUsd(-totals.bundleSaving)}</bdi>
          </p>
        )}

        {showStyle && (
          <div className="v2-style" data-style="">
            <p className="v2-style-t">
              <span>{dict.styleSame}</span> <strong dir="auto">{templateTitle}</strong>
            </p>
            {styles.length > 0 && (
              <div className="v2-style-tags" role="group" aria-label={dict.styleT}>
                {styles.map((tag) => (
                  <button key={tag} type="button" className="v2-enq-tpl" aria-pressed={cart.styleTag === tag} onClick={() => set({ styleTag: cart.styleTag === tag ? "" : tag })}>
                    {styleNames[tag]}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="v2-ex" role="radiogroup" aria-labelledby="v2-mail-t">
        <h3 id="v2-mail-t">{dict.emailT}</h3>
        <ul className="v2-ex-list">
          {emailChoices.map((choice) => (
            <li key={choice.key}>
              <label className="v2-ex-item" data-email={choice.key}>
                <input type="radio" name="v2-email" checked={cart.email === choice.key} onChange={() => set({ email: choice.key })} />
                <span className="v2-ex-box v2-ex-radio" aria-hidden="true"><Check size={15} strokeWidth={3} /></span>
                <span className="v2-ex-txt">
                  <span className="v2-ex-row">
                    <span>{choice.label}</span>
                    {choice.price > 0 && <bdi dir="ltr" className="v2-ex-price">+{formatUsd(choice.price)}</bdi>}
                  </span>
                  {choice.note && <small>{choice.note}</small>}
                </span>
              </label>
            </li>
          ))}
        </ul>
      </div>

      <V2Domain dict={dict} value={cart.domain} onChange={(domain) => set({ domain })} company={company} active={open} sentNote={domainSent} />

      <div className="v2-ex" role="group" aria-labelledby="v2-care-t">
        <h3 id="v2-care-t">{dict.careName}</h3>
        <ul className="v2-ex-list">
          {tick(cart.care, "care", dict.careName, `+${formatUsd(PRICES.care)}`, dict.careNote, () => set({ care: !cart.care }), dict.perYear)}
        </ul>
      </div>

      <div className="v2-ex v2-ai-soon" role="group" aria-labelledby="v2-aisoon-t">
        <h3 id="v2-aisoon-t">
          {dict.aiName} <span className="v2-tag">{dict.aiTag}</span>
        </h3>
        <ul className="v2-ex-list">
          {tick(cart.aiNotify, "ai", dict.aiNotify, "", "", () => set({ aiNotify: !cart.aiNotify }))}
        </ul>
      </div>

      <CartLines cart={cart} dict={dict} />

      <p className="v2-fine">{dict.fine}</p>

      <details className="v2-acc" data-terms="terms">
        <summary>
          <span className="v2-acc-t">{dict.termsT}</span>
          <ChevronDown size={18} aria-hidden="true" className="v2-acc-chev" />
        </summary>
        <div className="v2-acc-body">
          <ul className="v2-plain">
            {[dict.t1, dict.t2, dict.t3, dict.t4].map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </details>
    </div>
  );
}
