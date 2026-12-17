"use client";

import { Check, ChevronDown, Minus } from "lucide-react";
import type { ExtDict } from "@/lib/studio/ext-i18n";
import type { LocaleCode } from "@/lib/studio/i18n";
import { MARKETS, PACKAGE_KEYS, formatMoney, getMarket, marketName, type PackageKey } from "@/lib/studio/markets";
import type { PickDict } from "@/lib/studio/pick-i18n";
import { togglePlan, type V2Extra, type V2Plan } from "@/lib/studio/v2";
import { useStudioMarket } from "../StudioPricing";
import type { V2Copy } from "./types";
import { V2Extras, extraLabels } from "./V2Extras";

// Pricing as a view of the v2 page: the same packages and market selector as the
// classic pricing section (same market resolution, same prices). A package is
// chosen by tapping its card; the quote action of a card carries that choice, with
// the template in focus and the company name, into the enquiry. Under the cards the
// visitor ticks the extras they want (a chosen template, a brochure, a video, more
// languages), reads three plain-language notes for people new to websites, and asks
// for a written quote in one action. What is included, what is not, and the scope /
// extras / payment terms are collapsed in two disclosures, and live only here.
export function V2Pricing({
  locale,
  ext,
  scope,
  pick,
  plan,
  onPlan,
  extras,
  onExtras,
  templateTitle,
  onAsk,
}: {
  locale: LocaleCode;
  ext: ExtDict;
  scope: V2Copy["scope"];
  pick: PickDict;
  plan: V2Plan | null;
  onPlan: (plan: V2Plan | null) => void;
  extras: readonly V2Extra[];
  onExtras: (next: V2Extra[]) => void;
  templateTitle: string;
  onAsk: () => void;
}) {
  const { code, choose } = useStudioMarket(locale);
  const market = getMarket(code);
  const pk: Record<PackageKey, [string, string]> = {
    launch: [ext.pk1, ext.pk1d],
    export: [ext.pk2, ext.pk2d],
    global: [ext.pk3, ext.pk3d],
  };
  const planName: Record<V2Plan, string> = { launch: ext.pk1, export: ext.pk2, global: ext.pk3, maintenance: ext.pkM };
  const labels = extraLabels(pick);
  const summary = [...(plan ? [planName[plan]] : []), ...extras.map((k) => labels[k])];
  const included = [ext.i1, ext.i2, ext.i3, ext.i4, ext.i5, ext.i6, ext.i7, ext.i8];
  const excluded = [ext.x1, ext.x2, ext.x3, ext.x4, ext.x5, ext.x6];

  const card = (key: V2Plan, name: string, desc: string, amount: number, yearly: boolean) => {
    const selected = plan === key;
    return (
      <li key={key} className={`v2-pr-card${key === "maintenance" ? " v2-pr-card-m" : ""}`} data-plan={key} data-sel={selected ? "" : undefined}>
        <button type="button" className="v2-pr-pick" aria-pressed={selected} onClick={() => onPlan(togglePlan(plan, key))}>
          <span className="v2-pr-tick" aria-hidden="true"><Check size={15} strokeWidth={3} /></span>
          <span className="v2-pr-name">{name}</span>
          <span className="v2-pr-price">
            <small>{ext.pxFrom}</small>
            <bdi dir="ltr">{formatMoney(amount, market.currency)}</bdi>
            {yearly && <small>{ext.pxYear}</small>}
          </span>
          <span className="v2-pr-desc">{desc}</span>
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

      <V2Extras pick={pick} extras={extras} onExtras={onExtras} templateTitle={templateTitle} note />

      <section className="v2-easy" aria-labelledby="v2-easy-t">
        <h3 id="v2-easy-t">{pick.easyT}</h3>
        <ul className="v2-plain">
          <li>{pick.easy1}</li>
          <li>{pick.easy2}</li>
          <li>{pick.easy3}</li>
        </ul>
      </section>

      <p className="v2-fine">{ext.pxNote}</p>

      {summary.length > 0 && (
        <p className="v2-pr-sum" aria-live="polite">
          <strong>{pick.sumT}</strong>
          <span>{summary.join(" · ")}</span>
        </p>
      )}
      <button type="button" className="v2-btn v2-btn-primary v2-pr-cta" onClick={onAsk} aria-haspopup="dialog">
        {ext.pxAsk}
      </button>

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
            <h3>{scope.includedT}</h3>
            <ul className="v2-checks">
              {scope.included.map((item) => (
                <li key={item}><Check size={17} aria-hidden="true" className="v2-yes" /><span>{item}</span></li>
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
            <h3>{ext.pxExcluded}</h3>
            <ul className="v2-checks">
              {excluded.map((item) => (
                <li key={item}><Minus size={17} aria-hidden="true" className="v2-no" /><span>{item}</span></li>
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
