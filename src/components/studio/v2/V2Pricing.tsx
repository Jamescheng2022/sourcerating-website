"use client";

import { Check, Mail, Minus } from "lucide-react";
import type { ExtDict } from "@/lib/studio/ext-i18n";
import type { LocaleCode } from "@/lib/studio/i18n";
import { MARKETS, PACKAGE_KEYS, STUDIO_EMAIL, formatMoney, getMarket, marketName, type PackageKey } from "@/lib/studio/markets";
import { useStudioMarket } from "../StudioPricing";

// Pricing as a view of the v2 page: the same packages, market selector and scope
// lists as the classic pricing section (same market resolution, same prices), laid
// out as stacked cards that read well from a phone to a tablet.
export function V2Pricing({ locale, ext, addons }: { locale: LocaleCode; ext: ExtDict; addons: string }) {
  const { code, choose } = useStudioMarket(locale);
  const market = getMarket(code);
  const pk: Record<PackageKey, [string, string]> = {
    launch: [ext.pk1, ext.pk1d],
    export: [ext.pk2, ext.pk2d],
    global: [ext.pk3, ext.pk3d],
  };
  const included = [ext.i1, ext.i2, ext.i3, ext.i4, ext.i5, ext.i6, ext.i7, ext.i8];
  const excluded = [ext.x1, ext.x2, ext.x3, ext.x4, ext.x5, ext.x6];
  const mail = (pkg: string) => `mailto:${STUDIO_EMAIL}?subject=${encodeURIComponent(`Studio quote - ${pkg} - ${market.code} (${market.currency})`)}`;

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
        {PACKAGE_KEYS.map((key, i) => (
          <li key={key} className="v2-pr-card" data-hi={i === 1 ? "" : undefined}>
            <h3>{pk[key][0]}</h3>
            <p className="v2-pr-price">
              <small>{ext.pxFrom}</small>
              <bdi dir="ltr">{formatMoney(market.prices[key], market.currency)}</bdi>
            </p>
            <p className="v2-pr-desc">{pk[key][1]}</p>
            <a href={mail(pk[key][0])} className="v2-btn v2-pr-ask">{ext.pxAsk}</a>
          </li>
        ))}
        <li className="v2-pr-card v2-pr-card-m">
          <h3>{ext.pkM}</h3>
          <p className="v2-pr-price">
            <small>{ext.pxFrom}</small>
            <bdi dir="ltr">{formatMoney(market.maintenance, market.currency)}</bdi>
            <small>{ext.pxYear}</small>
          </p>
          <p className="v2-pr-desc">{ext.pkMd}</p>
          <a href={mail(ext.pkM)} className="v2-btn v2-pr-ask">{ext.pxAsk}</a>
        </li>
      </ul>

      <p className="v2-pr-local">
        {ext.pxLocal}:{" "}
        <bdi dir="ltr">{formatMoney(market.local[0], market.currency)} – {market.local[1].toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}</bdi>
      </p>
      <p className="v2-fine">{ext.pxNote}</p>

      <div className="v2-pr-sow">
        <section>
          <h3>{ext.pxIncluded}</h3>
          <ul className="v2-checks">
            {included.map((item) => (
              <li key={item}><Check size={17} aria-hidden="true" className="v2-yes" /><span>{item}</span></li>
            ))}
          </ul>
        </section>
        <section>
          <h3>{ext.pxExcluded}</h3>
          <ul className="v2-checks">
            {excluded.map((item) => (
              <li key={item}><Minus size={17} aria-hidden="true" className="v2-no" /><span>{item}</span></li>
            ))}
          </ul>
        </section>
      </div>
      <p className="v2-fine">{addons}</p>
      <p className="v2-pr-contact">
        <Mail size={18} aria-hidden="true" />
        <span>{ext.pxEmail}:</span>
        <a href={`mailto:${STUDIO_EMAIL}?subject=${encodeURIComponent(`Studio quote - ${market.code}`)}`} dir="ltr">{STUDIO_EMAIL}</a>
      </p>
    </div>
  );
}
