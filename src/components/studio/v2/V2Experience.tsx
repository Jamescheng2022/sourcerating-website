"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, FileText, Mail, Menu, MessageSquareText, Play, X } from "lucide-react";
import { cleanCompanyInput, COMPANY_KEY, COMPANY_MAX, sanitizeCompany, withCompany } from "@/lib/studio/company";
import { localeDir } from "@/lib/studio/i18n";
import { hashFor, isV2Hash, parseV2Hash, stepIndex, type V2Section, type V2Target } from "@/lib/studio/v2";
import { DemoTool } from "../DemoTool";
import { LocaleSwitcher } from "../LocaleSwitcher";
import type { TemplateSlug } from "@/lib/studio/core";
import type { V2Props } from "./types";
import { V2MenuBody } from "./V2MenuBody";
import { V2Sheet } from "./V2Sheet";
import { useDeck } from "./useDeck";

type Sheet = { kind: "detail" } | { kind: "menu"; section: V2Section | null } | null;

const noop = () => () => {};
function readStored(): string {
  try {
    return sanitizeCompany(window.sessionStorage.getItem(COMPANY_KEY));
  } catch {
    return "";
  }
}

// An independent, app-style way into the Studio templates. One full-height
// stage: a swipeable deck of template cards. A tap opens a template as a
// full-screen sheet with its working calculator; everything else (scope,
// payment, AI Smart Support status, demo video, secondary pages) sits behind
// the Menu. On phones the actions live in a floating bar at the bottom.
export function V2Experience({ locale, prefix, cards, copy, ext, video }: V2Props) {
  const slugs = useMemo(() => cards.map((c) => c.slug), [cards]);
  const { deckRef, active, goTo, onKeyDown } = useDeck(cards.length);
  const [sheet, setSheet] = useState<Sheet>(null);

  const stored = useSyncExternalStore(noop, readStored, () => "");
  const [typed, setTyped] = useState<string | null>(null);
  const company = typed ?? stored;
  const name = company.trim();

  function updateCompany(value: string) {
    const clean = cleanCompanyInput(value);
    setTyped(clean);
    try {
      if (clean.trim()) window.sessionStorage.setItem(COMPANY_KEY, clean.trim());
      else window.sessionStorage.removeItem(COMPANY_KEY);
    } catch { /* storage unavailable */ }
  }

  const writeHash = useCallback((target: V2Target | null) => {
    try {
      window.history.replaceState(null, "", window.location.pathname + window.location.search + hashFor(target));
    } catch { /* history unavailable */ }
  }, []);

  const openDetail = useCallback(
    (index: number) => {
      setSheet({ kind: "detail" });
      writeHash({ kind: "detail", slug: slugs[index] });
    },
    [slugs, writeHash],
  );
  const openMenu = useCallback(
    (section: V2Section | null) => {
      setSheet({ kind: "menu", section });
      writeHash({ kind: "menu", section });
    },
    [writeHash],
  );
  const closeSheet = useCallback(() => {
    setSheet(null);
    if (isV2Hash(window.location.hash, slugs)) writeHash(null);
  }, [slugs, writeHash]);

  // A link to #menu, #scope, #ai-support, #video or #try-<template> opens that view.
  useEffect(() => {
    const sync = () => {
      const target = parseV2Hash(window.location.hash, slugs);
      if (!target) return;
      if (target.kind === "detail") {
        goTo(slugs.indexOf(target.slug), false);
        setSheet({ kind: "detail" });
      } else {
        setSheet({ kind: "menu", section: target.section });
      }
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [slugs, goTo]);

  // Moving between templates inside the detail sheet keeps the deck behind it in step.
  function stepDetail(delta: number) {
    const next = stepIndex(active, delta, cards.length);
    if (next === active) return;
    goTo(next, false);
    writeHash({ kind: "detail", slug: slugs[next] });
  }

  const card = cards[active];
  const prev = cards[active - 1];
  const next = cards[active + 1];
  const detailOpen = sheet?.kind === "detail";
  const menuOpen = sheet?.kind === "menu";

  return (
    <div className="ws-page v2" dir={localeDir(locale)} lang={locale}>
      <header className="v2-top">
        <div className="v2-top-in">
          <Link href={prefix} className="v2-logo" aria-label="SourceRating Studio">
            <span className="v2-logo-mark" aria-hidden="true">S.</span>
            <span className="v2-logo-word">SourceRating Studio</span>
          </Link>
          <div className="v2-top-actions">
            <LocaleSwitcher locale={locale} searchLabel={copy.langSearch} selectLabel={copy.langSelect} />
            <button type="button" className="v2-btn" onClick={() => openMenu(null)} aria-haspopup="dialog">
              <Menu size={18} aria-hidden="true" />
              {copy.menu}
            </button>
            <Link href={`${prefix}/request`} className="v2-btn v2-btn-primary">
              {copy.enquire}
            </Link>
          </div>
        </div>
      </header>

      <main className="v2-main">
        <h1 className="v2-h1">{copy.heading}</h1>

        <div className="v2-stage">
          <ul className="v2-deck" ref={deckRef} tabIndex={0} aria-label={copy.deck} onKeyDown={onKeyDown}>
            {cards.map((c, i) => (
              <li key={c.slug} className="v2-slide" data-active={i === active ? "" : undefined}>
                <button type="button" className="v2-card" data-slug={c.slug} onClick={() => (i === active ? openDetail(i) : goTo(i))}>
                  <span className="v2-media">
                    <picture>
                      <source media="(max-width: 768px)" srcSet={c.imgMobile} width={390} height={550} />
                      <img src={c.imgDesktop} alt="" width={960} height={427} loading={i < 2 ? "eager" : "lazy"} decoding="async" draggable={false} />
                    </picture>
                    <span className="v2-pills">
                      <span className="v2-pill" dir="auto">{name || c.company}</span>
                      {c.sample && <span className="v2-pill v2-pill-quiet">{c.sample}</span>}
                    </span>
                  </span>
                  <span className="v2-meta">
                    <span className="v2-meta-text">
                      <span className="v2-title">{c.title}</span>
                      <span className="v2-sub">{c.sub}</span>
                      <span className="v2-tags">
                        {c.styles.map((tag) => (
                          <span key={tag}>{copy.styles[tag]}</span>
                        ))}
                      </span>
                    </span>
                    <span className="v2-go" aria-hidden="true">
                      <ChevronRight size={20} className="v2-flip" />
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <button type="button" className="v2-nav v2-nav-prev" onClick={() => goTo(active - 1)} disabled={!prev} aria-label={prev?.title ?? copy.prev} tabIndex={prev ? 0 : -1}>
            <ChevronLeft size={22} aria-hidden="true" className="v2-flip" />
          </button>
          <button type="button" className="v2-nav v2-nav-next" onClick={() => goTo(active + 1)} disabled={!next} aria-label={next?.title ?? copy.next} tabIndex={next ? 0 : -1}>
            <ChevronRight size={22} aria-hidden="true" className="v2-flip" />
          </button>
        </div>

        <div className="v2-dots" role="group" aria-label={copy.deck}>
          {cards.map((c, i) => (
            <button key={c.slug} type="button" onClick={() => goTo(i)} aria-label={c.title} aria-current={i === active ? "true" : undefined} />
          ))}
        </div>

        <p className="v2-lead">{copy.lead}</p>

        <ul className="v2-chips">
          <li>
            <button type="button" onClick={() => openMenu("ai-support")} aria-haspopup="dialog">
              <MessageSquareText size={17} aria-hidden="true" />
              <span>{copy.ai.title}</span>
              <small>{copy.ai.tag}</small>
            </button>
          </li>
          <li>
            <button type="button" onClick={() => openMenu("video")} aria-haspopup="dialog">
              <Play size={17} aria-hidden="true" />
              <span>{copy.video.title}</span>
              {!video && <small>{copy.video.soon}</small>}
            </button>
          </li>
          <li>
            <button type="button" onClick={() => openMenu("scope")} aria-haspopup="dialog">
              <FileText size={17} aria-hidden="true" />
              <span>{copy.scope.title}</span>
            </button>
          </li>
        </ul>
      </main>

      <nav className="v2-bar" aria-label={copy.barLabel}>
        <ul>
          <li>
            <button type="button" onClick={() => openMenu(null)} aria-haspopup="dialog">
              <Menu size={21} aria-hidden="true" />
              <span>{copy.menu}</span>
            </button>
          </li>
          <li>
            <LocaleSwitcher locale={locale} searchLabel={copy.langSearch} selectLabel={copy.langSelect} variant="bar" />
          </li>
          <li>
            <Link href={`${prefix}/request`}>
              <Mail size={21} aria-hidden="true" />
              <span>{copy.enquire}</span>
            </Link>
          </li>
          <li className="v2-bar-primary">
            <button type="button" onClick={() => openDetail(active)} aria-haspopup="dialog">
              <ArrowUpRight size={21} aria-hidden="true" className="v2-flip" />
              <span>{copy.open}</span>
            </button>
          </li>
        </ul>
      </nav>

      <V2Sheet open={detailOpen} onClose={closeSheet} labelledBy="v2-detail-title" className="v2-detail" lazy>
        <header className="v2-sh-head">
          <button type="button" className="v2-ic" onClick={closeSheet} aria-label={copy.close}>
            <X size={20} aria-hidden="true" />
          </button>
          <h2 id="v2-detail-title">{card.title}</h2>
          <div className="v2-step">
            <button type="button" className="v2-ic" onClick={() => stepDetail(-1)} disabled={!prev} aria-label={prev?.title ?? copy.prev}>
              <ChevronLeft size={20} aria-hidden="true" className="v2-flip" />
            </button>
            <button type="button" className="v2-ic" onClick={() => stepDetail(1)} disabled={!next} aria-label={next?.title ?? copy.next}>
              <ChevronRight size={20} aria-hidden="true" className="v2-flip" />
            </button>
          </div>
        </header>
        <div className="v2-sh-body" tabIndex={-1} data-v2-focus="">
          <div className="v2-dt" key={card.slug}>
            <div className="v2-dt-side">
              <div className="v2-dt-media">
                <picture>
                  <source media="(max-width: 768px)" srcSet={card.imgMobile} />
                  <img src={card.imgDesktop} alt="" decoding="async" draggable={false} />
                </picture>
                <span className="v2-pills">
                  <span className="v2-pill" dir="auto">{name || card.company}</span>
                  {card.sample && <span className="v2-pill v2-pill-quiet">{card.sample}</span>}
                </span>
              </div>
              <p className="v2-dt-sub">{card.sub}</p>
              <label className="v2-company">
                <span className="v2-sr">{copy.companyLabel}</span>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => updateCompany(e.target.value)}
                  placeholder={copy.companyPh}
                  autoComplete="organization"
                  maxLength={COMPANY_MAX}
                  dir="auto"
                />
              </label>
            </div>
            <div className="v2-dt-tool">
              <DemoTool slug={card.slug as TemplateSlug} ext={ext} title={card.toolTitle} products={card.products} />
            </div>
          </div>
        </div>
        <footer className="v2-sh-foot">
          <button type="button" className="v2-btn v2-btn-quiet" onClick={closeSheet}>
            {copy.close}
          </button>
          <Link href={card.requestHref} className="v2-btn">
            {copy.enquire}
          </Link>
          <a href={withCompany(card.demoHref, name)} className="v2-btn v2-btn-primary">
            {copy.open}
            <ArrowUpRight size={17} aria-hidden="true" className="v2-flip" />
          </a>
        </footer>
      </V2Sheet>

      <V2Sheet open={menuOpen} onClose={closeSheet} labelledBy="v2-menu-title" className="v2-menu">
        <header className="v2-sh-head">
          <h2 id="v2-menu-title">{copy.menu}</h2>
          <button type="button" className="v2-ic" onClick={closeSheet} aria-label={copy.close}>
            <X size={20} aria-hidden="true" />
          </button>
        </header>
        <div className="v2-sh-body" tabIndex={-1} data-v2-focus="">
          <V2MenuBody
            copy={copy}
            video={video}
            section={sheet?.kind === "menu" ? sheet.section : null}
            onSection={(section) => {
              setSheet({ kind: "menu", section });
              writeHash({ kind: "menu", section });
            }}
          />
        </div>
      </V2Sheet>
    </div>
  );
}
