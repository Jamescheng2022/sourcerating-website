"use client";

import { chosenDomain, computeCart, formatUsd, type CartLine, type CartState } from "@/lib/studio/cart";
import type { CartDict } from "@/lib/studio/cart-i18n";

// The live estimate, shown in two places that read the same cart: the footer bar of the
// pricing view (always in reach, on a phone too) and the read-only summary at the top of
// the enquiry. Amounts are USD for everyone and stay left-to-right inside right-to-left pages.

export function lineLabel(line: CartLine, dict: CartDict, cart: CartState): string {
  switch (line.key) {
    case "base": return dict.baseName;
    case "pages": return dict.pagesName;
    case "langCommon": return `${dict.langName} × ${line.qty}`;
    case "langRtl": return `${dict.langRtl} × ${line.qty}`;
    case "brochure": return dict.broName;
    case "video": return dict.vidName;
    case "bundle": return dict.bundle;
    case "email": return cart.email === "full" ? dict.emailFull : dict.emailForward;
  }
}

/** One short text for the chosen (or still open) web address. */
export function domainText(cart: CartState, dict: CartDict): string {
  const address = chosenDomain(cart.domain);
  if (address) return address;
  if (cart.domain.mode === "new") return dict.domNew;
  if (cart.domain.mode === "own") return dict.domOwn;
  return dict.domUndecided;
}

export function CartLines({ cart, dict }: { cart: CartState; dict: CartDict }) {
  const totals = computeCart(cart);
  return (
    <section className="v2-est" aria-labelledby="v2-est-t">
      <h3 id="v2-est-t">{dict.sumT}</h3>
      <ul className="v2-est-list">
        {totals.lines.map((line) => (
          <li key={`${line.key}-${line.amount}`} data-line={line.key} data-saving={line.amount < 0 ? "" : undefined}>
            <span>{lineLabel(line, dict, cart)}</span>
            <bdi dir="ltr">{formatUsd(line.amount)}</bdi>
          </li>
        ))}
      </ul>
      <p className="v2-est-total">
        <span>{dict.oneTime}</span>
        <strong><bdi dir="ltr" data-cart-total="">{formatUsd(totals.oneTime)}</bdi></strong>
      </p>
      {totals.yearly > 0 && (
        <>
          <p className="v2-est-year">
            <span>{dict.yearly}</span>
            <span><bdi dir="ltr">{formatUsd(totals.yearly)}</bdi> {dict.perYear}</span>
          </p>
          <p className="v2-est-year">
            <span>{dict.firstYear}</span>
            <bdi dir="ltr">{formatUsd(totals.firstYear)}</bdi>
          </p>
        </>
      )}
      <p className="v2-est-year">
        <span>{dict.domLine}</span>
        <bdi dir="auto">{domainText(cart, dict)}</bdi>
      </p>
    </section>
  );
}

/** The sticky footer of the pricing view: total on one side, the quote button on the other. */
export function CartBar({ cart, dict, onAsk }: { cart: CartState; dict: CartDict; onAsk: () => void }) {
  const totals = computeCart(cart);
  return (
    <>
      <div className="v2-cart-sum" aria-live="polite">
        <span className="v2-cart-label">{dict.oneTime}</span>
        <strong className="v2-cart-total"><bdi dir="ltr" data-cart-bar-total="">{formatUsd(totals.oneTime)}</bdi></strong>
        <span className="v2-cart-sub">
          {totals.yearly > 0 && <><bdi dir="ltr">+ {formatUsd(totals.yearly)}</bdi> {dict.perYear}</>}
          {totals.yearly > 0 && " · "}
          <bdi dir="auto">{domainText(cart, dict)}</bdi>
        </span>
      </div>
      <button type="button" className="v2-btn v2-btn-primary v2-cart-ask" onClick={onAsk} aria-haspopup="dialog">
        {dict.ask}
      </button>
    </>
  );
}
