"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import type { StyleTag } from "@/lib/studio/catalog";
import { cleanCompanyInput, COMPANY_KEY, COMPANY_MAX, sanitizeCompany } from "@/lib/studio/company";

export type FeedCardKind = "home" | "mobile" | "tool" | "photo";

export interface FeedCard {
  id: string;
  slug: string;
  kind: FeedCardKind;
  href: string;
  img?: string;
  imgW?: number;
  imgH?: number;
  title: string; // industry label
  sub: string; // tagline or tool name
  badge: string; // kind label
  sample?: string; // set when the screenshot is the English demo shown on a non-English page
  readout?: string; // tool tiles only, LTR designation
  palette?: { bg: string; fg: string; accent: string };
  company: string; // default demo company name
  styles: StyleTag[];
}

export interface FeedLabels {
  fStyle: string;
  fIndustry: string;
  fAll: string;
  companyLabel: string;
  companyPh: string;
  noMatch: string;
  styles: Record<StyleTag, string>;
  industries: { slug: string; label: string }[];
}

const noop = () => () => {};
function readStored(): string {
  try {
    return sanitizeCompany(window.sessionStorage.getItem(COMPANY_KEY));
  } catch {
    return "";
  }
}

function withCompany(href: string, company: string): string {
  if (!company) return href;
  const [path, hash] = href.split("#");
  return `${path}?company=${encodeURIComponent(company)}${hash ? `#${hash}` : ""}`;
}

// Horizontally scrolling chip row. Fades appear only on the side that still has
// hidden chips (`data-more-start` / `data-more-end`, styled in studio.css).
// scrollLeft is negative in RTL, so only its magnitude is used.
function ChipRow({ "aria-label": label, children }: { "aria-label": string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const sync = () => {
      const max = el.scrollWidth - el.clientWidth;
      const pos = Math.abs(el.scrollLeft);
      el.toggleAttribute("data-more-start", pos > 2);
      el.toggleAttribute("data-more-end", max - pos > 2);
    };
    sync();
    el.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    // The row itself can change size without a window resize (font loading,
    // locale text, the controls grid reflowing), and so can the chips inside it.
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(sync);
    observer?.observe(el);
    for (const child of Array.from(el.children)) observer?.observe(child);
    return () => {
      el.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
      observer?.disconnect();
    };
  }, []);
  return (
    <div className="sf-chips" role="group" aria-label={label} ref={ref}>
      {children}
    </div>
  );
}

export function StudioFeed({ cards, labels }: { cards: FeedCard[]; labels: FeedLabels }) {
  const [style, setStyle] = useState<StyleTag | "">("");
  const [industry, setIndustry] = useState("");
  const stored = useSyncExternalStore(noop, readStored, () => "");
  const [typed, setCompany] = useState<string | null>(null);
  const company = typed ?? stored;

  function updateCompany(value: string) {
    // Keep what the visitor typed (including a space between words) but drop
    // characters the demo pages would not accept anyway.
    const clean = cleanCompanyInput(value);
    setCompany(clean);
    try {
      if (clean.trim()) window.sessionStorage.setItem(COMPANY_KEY, clean.trim());
      else window.sessionStorage.removeItem(COMPANY_KEY);
    } catch { /* storage unavailable */ }
  }

  const visible = useMemo(
    () => cards.filter((c) => (!style || c.styles.includes(style)) && (!industry || c.slug === industry)),
    [cards, style, industry],
  );
  const name = company.trim();

  return (
    <div className="sf">
      <div className="sf-controls">
        <label className="sf-company">
          <span className="sr-only">{labels.companyLabel}</span>
          <input
            type="text"
            value={company}
            onChange={(e) => updateCompany(e.target.value)}
            placeholder={labels.companyPh}
            autoComplete="organization"
            maxLength={COMPANY_MAX}
            dir="auto"
          />
        </label>
        <ChipRow aria-label={labels.fStyle}>
          <button type="button" aria-pressed={style === ""} onClick={() => setStyle("")}>{labels.fAll}</button>
          {(Object.keys(labels.styles) as StyleTag[]).map((tag) => (
            <button key={tag} type="button" aria-pressed={style === tag} onClick={() => setStyle(style === tag ? "" : tag)}>
              {labels.styles[tag]}
            </button>
          ))}
        </ChipRow>
        <ChipRow aria-label={labels.fIndustry}>
          <button type="button" aria-pressed={industry === ""} onClick={() => setIndustry("")}>{labels.fAll}</button>
          {labels.industries.map((ind) => (
            <button key={ind.slug} type="button" aria-pressed={industry === ind.slug} onClick={() => setIndustry(industry === ind.slug ? "" : ind.slug)}>
              {ind.label}
            </button>
          ))}
        </ChipRow>
      </div>

      {visible.length === 0 ? (
        <p className="sf-empty">{labels.noMatch}</p>
      ) : (
        <ul className="sf-feed">
          {visible.map((card) => (
            <li key={card.id} className={`sf-card sf-k-${card.kind}`}>
              <a href={withCompany(card.href, name)} data-slug={card.slug}>
                {card.kind === "tool" && card.palette ? (
                  <span className="sf-tool" style={{ background: card.palette.bg, color: card.palette.fg }}>
                    <span className="sf-tool-dot" style={{ background: card.palette.accent }} />
                    <span className="sf-tool-name">{card.sub}</span>
                    <bdi dir="ltr" className="sf-readout" style={{ borderColor: card.palette.accent }}>{card.readout}</bdi>
                    <span className="sf-tool-bars" aria-hidden="true">
                      <i style={{ background: card.palette.accent, width: "72%" }} />
                      <i style={{ background: card.palette.fg, width: "48%", opacity: 0.35 }} />
                      <i style={{ background: card.palette.fg, width: "60%", opacity: 0.2 }} />
                    </span>
                  </span>
                ) : (
                  <span className="sf-media">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={card.img} alt="" width={card.imgW} height={card.imgH} loading="lazy" decoding="async" />
                    {card.sample && <span className="sf-sample">{card.sample}</span>}
                  </span>
                )}
                <span className="sf-brand" dir="auto">{name || card.company}</span>
                <span className="sf-meta">
                  <span className="sf-badge">{card.badge}</span>
                  <span className="sf-title">{card.title}</span>
                  {card.kind !== "tool" && <span className="sf-sub">{card.sub}</span>}
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
