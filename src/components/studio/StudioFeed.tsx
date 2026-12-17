"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { StyleTag } from "@/lib/studio/catalog";
import { cleanCompanyInput, COMPANY_KEY, COMPANY_MAX, sanitizeCompany } from "@/lib/studio/company";

// One card per template. The deck swipes sideways like a short-video feed: the
// card in the middle is the one you are looking at, the neighbours peek in from
// both sides, and a tap anywhere on a card opens that template's full demo.
export interface FeedCard {
  id: string;
  slug: string;
  href: string;
  imgDesktop: string;
  imgMobile: string;
  title: string; // industry label
  sub: string; // one-line positioning
  company: string; // default demo company name
  styles: StyleTag[];
  sample?: string; // set when the screenshot is the English demo shown on a non-English page
}

export interface FeedLabels {
  deck: string; // accessible name of the swipe area and the position dots
  companyLabel: string;
  companyPh: string;
  open: string;
  styles: Record<StyleTag, string>;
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

export function StudioFeed({ cards, labels }: { cards: FeedCard[]; labels: FeedLabels }) {
  const stored = useSyncExternalStore(noop, readStored, () => "");
  const [typed, setCompany] = useState<string | null>(null);
  const company = typed ?? stored;
  const [active, setActive] = useState(0);
  const deckRef = useRef<HTMLUListElement>(null);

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

  // The active card is the one whose centre is closest to the deck's centre.
  // Measured from bounding boxes, so it is the same in LTR and RTL (where
  // scrollLeft is negative).
  useEffect(() => {
    const deck = deckRef.current;
    if (!deck) return;
    let frame = 0;
    const sync = () => {
      frame = 0;
      const box = deck.getBoundingClientRect();
      const mid = box.left + box.width / 2;
      let best = 0;
      let bestGap = Infinity;
      Array.from(deck.children).forEach((slide, i) => {
        const r = slide.getBoundingClientRect();
        const gap = Math.abs(r.left + r.width / 2 - mid);
        if (gap < bestGap) {
          bestGap = gap;
          best = i;
        }
      });
      setActive(best);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(sync);
    };
    deck.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      deck.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const goTo = useCallback((index: number) => {
    const deck = deckRef.current;
    const slide = deck?.children[index] as HTMLElement | undefined;
    if (!deck || !slide) return;
    const box = deck.getBoundingClientRect();
    const r = slide.getBoundingClientRect();
    // Positive delta moves content left in both writing directions.
    const delta = r.left + r.width / 2 - (box.left + box.width / 2);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    deck.scrollTo({ left: deck.scrollLeft + delta, behavior: reduce ? "auto" : "smooth" });
  }, []);

  function onKeyDown(e: React.KeyboardEvent<HTMLUListElement>) {
    if (e.target !== e.currentTarget) return;
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const forward = (e.key === "ArrowRight") !== rtl;
    e.preventDefault();
    goTo(Math.min(cards.length - 1, Math.max(0, active + (forward ? 1 : -1))));
  }

  const name = company.trim();
  const prev = cards[active - 1];
  const next = cards[active + 1];

  return (
    <div className="sf">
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

      <div className="sf-stage">
        <ul className="sf-deck" ref={deckRef} tabIndex={0} aria-label={labels.deck} onKeyDown={onKeyDown}>
          {cards.map((card, i) => (
            <li key={card.id} className="sf-slide" data-active={i === active ? "" : undefined}>
              <a href={withCompany(card.href, name)} data-slug={card.slug}>
                <span className="sf-media">
                  <picture>
                    <source media="(max-width: 768px)" srcSet={card.imgMobile} width={390} height={550} />
                    <img src={card.imgDesktop} alt="" width={960} height={427} loading={i < 2 ? "eager" : "lazy"} decoding="async" draggable={false} />
                  </picture>
                  <span className="sf-pills">
                    <span className="sf-brand" dir="auto">{name || card.company}</span>
                    {card.sample && <span className="sf-sample">{card.sample}</span>}
                  </span>
                </span>
                <span className="sf-meta">
                  <span className="sf-title">{card.title}</span>
                  <span className="sf-sub">{card.sub}</span>
                  <span className="sf-tags">
                    {card.styles.map((tag) => (
                      <span key={tag}>{labels.styles[tag]}</span>
                    ))}
                  </span>
                  <span className="sf-open">
                    {labels.open}
                    <ChevronRight size={16} aria-hidden="true" className="sf-open-ic" />
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
        <button type="button" className="sf-nav sf-prev" onClick={() => goTo(active - 1)} disabled={!prev} aria-label={prev?.title ?? labels.deck} tabIndex={prev ? 0 : -1}>
          <ChevronLeft size={22} aria-hidden="true" />
        </button>
        <button type="button" className="sf-nav sf-next" onClick={() => goTo(active + 1)} disabled={!next} aria-label={next?.title ?? labels.deck} tabIndex={next ? 0 : -1}>
          <ChevronRight size={22} aria-hidden="true" />
        </button>
      </div>

      <div className="sf-dots" role="group" aria-label={labels.deck}>
        {cards.map((card, i) => (
          <button key={card.id} type="button" onClick={() => goTo(i)} aria-label={card.title} aria-current={i === active ? "true" : undefined} />
        ))}
      </div>
    </div>
  );
}
