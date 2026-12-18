"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { DOMAIN_MODES, brandKeyword, formatPrice, isSupportedDomain, minYearsFor, normalizeDomain, type DomainChoice, type DomainMode, type DomainSuggestion } from "@/lib/studio/cart";
import type { CartDict } from "@/lib/studio/cart-i18n";

// The web address step of the price configurator: find a new address, use an own one,
// or decide later. Suggestions come from /api/domains/search (a read-only lookup the
// studio configures on the server). When that lookup is not set up, fails or finds
// nothing, the visitor simply types the address they would like: no error, no fake
// results, nothing in the console. Address fees are never part of the estimate.

type Lookup = { q: string; state: "ok" | "off"; list: DomainSuggestion[] };

interface RawSuggestion {
  name?: string;
  registrable?: boolean;
  tier?: string;
  currency?: string;
  firstYear?: number | null;
  renewal?: number | null;
  minYears?: number;
  supported?: boolean;
  reason?: string;
}

function readLookup(q: string, body: unknown): Lookup {
  const data = body as { configured?: boolean; domains?: RawSuggestion[] } | null;
  if (!data || data.configured !== true || !Array.isArray(data.domains)) return { q, state: "off", list: [] };
  const list: DomainSuggestion[] = [];
  for (const item of data.domains) {
    const name = typeof item.name === "string" ? normalizeDomain(item.name) : "";
    if (!name || item.registrable !== true || item.supported === false) continue; // anything else is checked by hand
    list.push({
      name,
      registrable: true,
      tier: item.tier ?? "standard",
      currency: item.currency ?? "USD",
      firstYear: typeof item.firstYear === "number" ? item.firstYear : null,
      renewal: typeof item.renewal === "number" ? item.renewal : null,
      minYears: typeof item.minYears === "number" ? item.minYears : 1,
      reason: "",
    });
    if (list.length >= 5) break;
  }
  return { q, state: list.length ? "ok" : "off", list };
}

export function V2Domain({
  dict,
  value,
  onChange,
  company,
  active,
  sentNote,
}: {
  dict: CartDict;
  value: DomainChoice;
  onChange: (next: DomainChoice) => void;
  company: string;
  active: boolean; // the pricing view is open (nothing is looked up while it is closed)
  sentNote: string; // says what the search sends and to whom, shown before it can run
}) {
  // The brand word starts from the company name and stays editable.
  const [brandInput, setBrandInput] = useState<string | null>(null);
  const keyword = brandKeyword(brandInput ?? company);
  const [lookup, setLookup] = useState<Lookup | null>(null);
  const searching = value.mode === "new" && active && keyword.length >= 2;

  useEffect(() => {
    if (!searching) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      fetch(`/api/domains/search?q=${encodeURIComponent(keyword)}`, { signal: controller.signal, headers: { Accept: "application/json" } })
        .then((res) => (res.ok ? res.json() : null))
        .then((body) => setLookup(readLookup(keyword, body)))
        .catch(() => {
          if (!controller.signal.aborted) setLookup({ q: keyword, state: "off", list: [] });
        });
    }, 500);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [searching, keyword]);

  const current = lookup && lookup.q === keyword ? lookup : null;
  const pending = searching && !current;
  const typedClean = normalizeDomain(value.typed);
  const showBad = value.typed.trim().length > 0 && !typedClean;
  const modeLabel: Record<DomainMode, string> = { new: dict.domNew, own: dict.domOwn, later: dict.domLater };

  const setMode = (mode: DomainMode) => onChange({ ...value, mode, picked: mode === "new" ? value.picked : "" });

  return (
    <div className="v2-ex v2-dom" role="group" aria-labelledby="v2-dom-t">
      <h3 id="v2-dom-t">{dict.domT}</h3>
      <ul className="v2-ex-list">
        {DOMAIN_MODES.map((mode) => (
          <li key={mode}>
            <label className="v2-ex-item" data-domain-mode={mode}>
              <input type="radio" name="v2-domain-mode" checked={value.mode === mode} onChange={() => setMode(mode)} />
              <span className="v2-ex-box v2-ex-radio" aria-hidden="true"><Check size={15} strokeWidth={3} /></span>
              <span className="v2-ex-txt">
                {modeLabel[mode]}
                {mode === "own" && <small>{dict.domOwnNote}</small>}
                {mode === "new" && <small data-domain-sent="">{sentNote}</small>}
              </span>
            </label>
          </li>
        ))}
      </ul>

      {value.mode === "new" && (
        <div className="v2-dom-body">
          <label className="v2-field">
            <span>{dict.domBrand}</span>
            <input
              type="text"
              value={brandInput ?? keyword}
              onChange={(e) => setBrandInput(e.target.value.slice(0, 40))}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              dir="ltr"
              data-domain-brand=""
            />
          </label>

          {pending && <p className="v2-fine" role="status">{dict.domSearching}</p>}

          {current && current.list.length > 0 && (
            <div className="v2-dom-pick" role="group" aria-label={dict.domPickT}>
              <p className="v2-dom-pick-t">{dict.domPickT}</p>
              <ul className="v2-dom-list">
                {current.list.map((item) => {
                  const picked = value.picked === item.name;
                  return (
                    <li key={item.name}>
                      <button type="button" className="v2-dom-opt" aria-pressed={picked} data-domain-suggestion={item.name} onClick={() => onChange({ ...value, mode: "new", picked: picked ? "" : item.name })}>
                        <span className="v2-dom-name" dir="ltr">{item.name}</span>
                        <span className="v2-dom-price">
                          {item.firstYear !== null && <bdi dir="ltr">{formatPrice(item.firstYear)} {dict.domFirst}</bdi>}
                          {item.renewal !== null && <bdi dir="ltr"> · {dict.domRenew} {formatPrice(item.renewal)}</bdi>}
                          {item.minYears > 1 && <em> · {dict.domMin}</em>}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          <label className="v2-field">
            <span>{dict.domTyped}</span>
            <input
              type="text"
              inputMode="url"
              value={value.typed}
              onChange={(e) => onChange({ ...value, typed: e.target.value.slice(0, 80), picked: "" })}
              placeholder="yourcompany.com"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              dir="ltr"
              aria-invalid={showBad ? true : undefined}
              data-domain-typed=""
            />
          </label>
          {showBad && <p className="v2-fine v2-bad" role="alert">{dict.domBad}</p>}
          {!showBad && typedClean && !isSupportedDomain(typedClean) && <p className="v2-fine">{dict.domHand}</p>}
          {!showBad && typedClean && minYearsFor(typedClean) > 1 && <p className="v2-fine">{dict.domMin}</p>}
          <p className="v2-fine">{dict.domTypedNote}</p>
        </div>
      )}

      {value.mode === "own" && (
        <div className="v2-dom-body">
          <label className="v2-field">
            <span>{dict.domOwnLabel}</span>
            <input
              type="text"
              inputMode="url"
              value={value.typed}
              onChange={(e) => onChange({ ...value, typed: e.target.value.slice(0, 80) })}
              placeholder="yourcompany.com"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              dir="ltr"
              aria-invalid={showBad ? true : undefined}
              data-domain-typed=""
            />
          </label>
          {showBad && <p className="v2-fine v2-bad" role="alert">{dict.domBad}</p>}
        </div>
      )}
    </div>
  );
}
