"use client";

import { useSyncExternalStore } from "react";
import { Check, Mail, Minus } from "lucide-react";
import { InfoDrawer } from "./InfoDrawer";
import type { LocaleCode } from "@/lib/studio/i18n";
import type { ExtDict } from "@/lib/studio/ext-i18n";
import { DEFAULT_MARKET, MARKETS, MARKET_STORAGE_KEY, PACKAGE_KEYS, STUDIO_EMAIL, formatMoney, getMarket, isMarketCode, marketName, resolveMarket, type PackageKey } from "@/lib/studio/markets";

// The market (country / currency) is the visitor's: it is not tied to the page
// language. The prerendered HTML uses the language's neutral default; on the
// client the market is resolved from ?market=, the visitor's own choice in this
// session, the device time zone and the browser language region (no network
// call, no IP lookup). Changing the selector overrides all of them.
let chosen: string | null = null;
const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
};
function choose(code: string) {
  chosen = code;
  try {
    window.sessionStorage.setItem(MARKET_STORAGE_KEY, code);
  } catch { /* storage unavailable: the in-memory choice still applies */ }
  listeners.forEach((l) => l());
}
function readMarket(locale: LocaleCode): string {
  let param: string | null = null;
  let stored: string | null = chosen;
  let timeZone: string | null = null;
  let languages: readonly string[] = [];
  try {
    param = new URLSearchParams(window.location.search).get("market");
    stored = stored ?? window.sessionStorage.getItem(MARKET_STORAGE_KEY);
  } catch { /* URL or storage unavailable */ }
  try {
    timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? null;
    languages = navigator.languages ?? [];
  } catch { /* Intl or navigator unavailable */ }
  // A visitor's own choice beats the link: the link only pre-selects.
  return resolveMarket(locale, { param: chosen ? null : param, stored: isMarketCode(stored) ? stored : null, timeZone, languages }).code;
}

// Shared by the classic pricing section and the v2 pricing view, so both resolve
// and remember the visitor's market in the same way.
export function useStudioMarket(locale: LocaleCode): { code: string; choose: (code: string) => void } {
  const code = useSyncExternalStore(subscribe, () => readMarket(locale), () => DEFAULT_MARKET[locale]);
  return { code, choose };
}

export function StudioPricing({ locale, ext, includedLabel, addonsNote, closeLabel }: { locale: LocaleCode; ext: ExtDict; includedLabel: string; addonsNote: string; closeLabel: string }) {
  const { code, choose } = useStudioMarket(locale);
  const market = getMarket(code);
  const pk: Record<PackageKey, [string, string]> = {
    launch: [ext.pk1, ext.pk1d],
    export: [ext.pk2, ext.pk2d],
    global: [ext.pk3, ext.pk3d],
  };
  const included = [ext.i1, ext.i2, ext.i3, ext.i4, ext.i5, ext.i6, ext.i7, ext.i8];
  const excluded = [ext.x1, ext.x2, ext.x3, ext.x4, ext.x5, ext.x6];
  const mail = (pkg: string) =>
    `mailto:${STUDIO_EMAIL}?subject=${encodeURIComponent(`Studio quote - ${pkg} - ${market.code} (${market.currency})`)}`;

  return (
    <div className="sp">
      <label className="sp-market">
        <span>{ext.pxMarket}</span>
        <select value={code} onChange={(e) => choose(e.target.value)}>
          {MARKETS.map((m) => (
            <option key={m.code} value={m.code} suppressHydrationWarning>
              {marketName(m.code, locale)} · {m.currency}
            </option>
          ))}
        </select>
      </label>

      <div className="sp-grid">
        {PACKAGE_KEYS.map((key, i) => (
          <article key={key} className={`sp-card${i === 1 ? " sp-card-hi" : ""}`}>
            <h3>{pk[key][0]}</h3>
            <p className="sp-price">
              <span className="sp-from">{ext.pxFrom}</span>
              <bdi dir="ltr">{formatMoney(market.prices[key], market.currency)}</bdi>
            </p>
            <p className="sp-desc">{pk[key][1]}</p>
            <a href={mail(pk[key][0])} className="sp-ask">{ext.pxAsk}</a>
          </article>
        ))}
        <article className="sp-card sp-card-m">
          <h3>{ext.pkM}</h3>
          <p className="sp-price">
            <span className="sp-from">{ext.pxFrom}</span>
            <bdi dir="ltr">{formatMoney(market.maintenance, market.currency)}</bdi>
            <span className="sp-from">{ext.pxYear}</span>
          </p>
          <p className="sp-desc">{ext.pkMd}</p>
          <a href={mail(ext.pkM)} className="sp-ask">{ext.pxAsk}</a>
        </article>
      </div>

      <p className="sp-local">
        {ext.pxLocal}:{" "}
        <bdi dir="ltr">{formatMoney(market.local[0], market.currency)} – {market.local[1].toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}</bdi>
      </p>
      <p className="sp-note">{ext.pxNote}</p>

      <InfoDrawer id="included" title={includedLabel} trigger={includedLabel} closeLabel={closeLabel}>
        <div className="sp-sow">
          <div>
            <h3>{ext.pxIncluded}</h3>
            <ul>
              {included.map((item) => (
                <li key={item}><Check size={17} aria-hidden="true" className="sp-yes" />{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3>{ext.pxExcluded}</h3>
            <ul>
              {excluded.map((item) => (
                <li key={item}><Minus size={17} aria-hidden="true" className="sp-no" />{item}</li>
              ))}
            </ul>
          </div>
        </div>
        <p className="sp-note">{addonsNote}</p>
        <p className="sp-contact">
          <Mail size={18} aria-hidden="true" />
          <span>{ext.pxEmail}:</span>
          <a href={`mailto:${STUDIO_EMAIL}?subject=${encodeURIComponent(`Studio quote - ${market.code}`)}`} dir="ltr">{STUDIO_EMAIL}</a>
        </p>
      </InfoDrawer>
    </div>
  );
}
