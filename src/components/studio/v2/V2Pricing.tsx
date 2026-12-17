"use client";

import { Check, ChevronDown, Minus } from "lucide-react";
import type { ExtDict } from "@/lib/studio/ext-i18n";
import type { LocaleCode } from "@/lib/studio/i18n";
import { MARKETS, PACKAGE_KEYS, formatMoney, getMarket, marketName, type PackageKey } from "@/lib/studio/markets";
import { togglePlan, type V2Plan } from "@/lib/studio/v2";
import { useStudioMarket } from "../StudioPricing";
import type { V2Copy } from "./types";

// Pricing as a view of the v2 page: the same packages and market selector as the
// classic pricing section (same market resolution, same prices). A package is
// chosen by tapping its card; the quote action of a card carries that choice, with
// the template in focus and the company name, into the enquiry. What is included,
// what is not, and the scope / extras / payment terms are collapsed under the
// cards, and live only here (the menu does not repeat them).
export function V2Pricing({
  locale,
  ext,
  scope,
  plan,
  onPlan,
  onAsk,
}: {
  locale: LocaleCode;
  ext: ExtDict;
  scope: V2Copy["scope"];
  plan: V2Plan | null;
  onPlan: (plan: V2Plan | null) => void;
  onAsk: (plan: V2Plan) => void;
}) {
  const { code, choose } = useStudioMarket(locale);
  const market = getMarket(code);
  const pk: Record<PackageKey, [string, string]> = {
    launch: [ext.pk1, ext.pk1d],
    export: [ext.pk2, ext.pk2d],
    global: [ext.pk3, ext.pk3d],
  };
  const included = [ext.i1, ext.i2, ext.i3, ext.i4, ext.i5, ext.i6, ext.i7, ext.i8];
  const excluded = [ext.x1, ext.x2, ext.x3, ext.x4, ext.x5, ext.x6];

  const card = (key: V2Plan, name: string, desc: string, amount: number, yearly: boolean) => {
    const selected = plan === key;
    return (
      <li key={key} className={`v2-pr-card${key === "maintenance" ? " v2-pr-card-m" : ""}`} data-plan={key} data-sel={selected ? "" : undefined}>
        <button type="button" className="v2-pr-pick" aria-pressed={selected} onClick={() => onPlan(togglePlan(plan, key))}>
          <span className="v2-pr-name">{name}</span>
          <span className="v2-pr-price">
            <small>{ext.pxFrom}</small>
            <bdi dir="ltr">{formatMoney(amount, market.currency)}</bdi>
            {yearly && <small>{ext.pxYear}</small>}
          </span>
          <span className="v2-pr-desc">{desc}</span>
        </button>
        <button type="button" className={`v2-btn v2-pr-ask${selected ? " v2-btn-primary" : ""}`} onClick={() => onAsk(key)} aria-haspopup="dialog">
          {ext.pxAsk}
        </button>
      </li>
    );
  };

  return (
    <div className="v2-pr">
      <label className="v2-field">
        <span>{ext.pxMarket}</span>
        <select value={code} onChange={(e) => choose(e.target.value)}>
          {MARKETS.map((m) => (
            <option key={m.code} value={m.code}>
              {marketName(m.code, locale)} · {m.currency}
            </option>
          ))}
        </select>
      </label>

      <ul className="v2-pr-list">
        {PACKAGE_KEYS.map((key) => card(key, pk[key][0], pk[key][1], market.prices[key], false))}
        {card("maintenance", ext.pkM, ext.pkMd, market.maintenance, true)}
      </ul>

      <p className="v2-pr-local">
        {ext.pxLocal}:{" "}
        <bdi dir="ltr">{formatMoney(market.local[0], market.currency)} – {market.local[1].toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}</bdi>
      </p>
      <p className="v2-fine">{ext.pxNote}</p>

      <div className="v2-group v2-pr-terms">
        <details className="v2-acc" data-terms="included">
          <summary>
            <span className="v2-acc-t">{ext.pxIncluded}</span>
            <ChevronDown size={18} aria-hidden="true" className="v2-acc-chev" />
          </summary>
          <div className="v2-acc-body">
            <ul className="v2-checks">
              {included.map((item) => (
                <li key={item}><Check size={17} aria-hidden="true" className="v2-yes" /><span>{item}</span></li>
              ))}
            </ul>
          </div>
        </details>

        <details className="v2-acc" data-terms="excluded">
          <summary>
            <span className="v2-acc-t">{ext.pxExcluded}</span>
            <ChevronDown size={18} aria-hidden="true" className="v2-acc-chev" />
          </summary>
          <div className="v2-acc-body">
            <ul className="v2-checks">
              {excluded.map((item) => (
                <li key={item}><Minus size={17} aria-hidden="true" className="v2-no" /><span>{item}</span></li>
              ))}
            </ul>
          </div>
        </details>

        <details className="v2-acc" data-terms="terms">
          <summary>
            <span className="v2-acc-t">{scope.title}</span>
            <ChevronDown size={18} aria-hidden="true" className="v2-acc-chev" />
          </summary>
          <div className="v2-acc-body">
            <h3>{scope.includedT}</h3>
            <ul className="v2-checks">
              {scope.included.map((item) => (
                <li key={item}><Check size={17} aria-hidden="true" className="v2-yes" /><span>{item}</span></li>
              ))}
            </ul>
            <h3>{scope.requestT}</h3>
            <ul className="v2-checks">
              {scope.request.map((item) => (
                <li key={item}><Minus size={17} aria-hidden="true" className="v2-no" /><span>{item}</span></li>
              ))}
            </ul>
            <h3>{scope.payT}</h3>
            <ul className="v2-plain">
              {scope.pay.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </details>
      </div>
    </div>
  );
}
