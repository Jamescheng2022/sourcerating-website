"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import type { StyleTag } from "@/lib/studio/catalog";

export const COMPANY_KEY = "sr-studio-company";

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
    return window.sessionStorage.getItem(COMPANY_KEY) || "";
  } catch {
    return "";
  }
}

function withCompany(href: string, company: string): string {
  if (!company) return href;
  const [path, hash] = href.split("#");
  return `${path}?company=${encodeURIComponent(company)}${hash ? `#${hash}` : ""}`;
}

export function StudioFeed({ cards, labels }: { cards: FeedCard[]; labels: FeedLabels }) {
  const [style, setStyle] = useState<StyleTag | "">("");
  const [industry, setIndustry] = useState("");
  const stored = useSyncExternalStore(noop, readStored, () => "");
  const [typed, setCompany] = useState<string | null>(null);
  const company = typed ?? stored;

  function updateCompany(value: string) {
    const clean = value.slice(0, 60);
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
            maxLength={60}
            dir="auto"
          />
        </label>
        <div className="sf-chips" role="group" aria-label={labels.fStyle}>
          <button type="button" aria-pressed={style === ""} onClick={() => setStyle("")}>{labels.fAll}</button>
          {(Object.keys(labels.styles) as StyleTag[]).map((tag) => (
            <button key={tag} type="button" aria-pressed={style === tag} onClick={() => setStyle(style === tag ? "" : tag)}>
              {labels.styles[tag]}
            </button>
          ))}
        </div>
        <div className="sf-chips" role="group" aria-label={labels.fIndustry}>
          <button type="button" aria-pressed={industry === ""} onClick={() => setIndustry("")}>{labels.fAll}</button>
          {labels.industries.map((ind) => (
            <button key={ind.slug} type="button" aria-pressed={industry === ind.slug} onClick={() => setIndustry(industry === ind.slug ? "" : ind.slug)}>
              {ind.label}
            </button>
          ))}
        </div>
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
