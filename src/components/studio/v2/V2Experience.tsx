"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, FileText, Mail, Menu, MessageSquareText, Play, X } from "lucide-react";
import { cleanCompanyInput, COMPANY_KEY, COMPANY_MAX, sanitizeCompany } from "@/lib/studio/company";
import { localeDir } from "@/lib/studio/i18n";
import { hashFor, isV2Hash, parseV2Hash, stepIndex, v2Path, withV2Context, type V2Section, type V2Target } from "@/lib/studio/v2";
import { DemoTool } from "../DemoTool";
import { LocaleSwitcher } from "../LocaleSwitcher";
import type { TemplateSlug } from "@/lib/studio/core";
import type { V2Props } from "./types";
import { V2MenuBody } from "./V2MenuBody";
import { V2Sheet } from "./V2Sheet";
import { useDeck } from "./useDeck";

type Sheet = { kind: "detail" } | { kind: "menu"; section: V2Section | null } | null;

// Marks the history entry that opening a sheet pushed, so closing knows to undo it.
const V2_SHEET_STATE = "v2Sheet";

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
export function V2Experience({ locale, cards, copy, ext, video }: V2Props) {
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

  // The open sheet, mirrored in a ref so history handlers always see the latest
  // value and closing is idempotent (Escape, the backdrop, the Back button and
  // a hash change can all ask for it at once).
  const sheetRef = useRef<Sheet>(null);
  const apply = useCallback((next: Sheet) => {
    sheetRef.current = next;
    setSheet(next);
  }, []);

  // Opening a sheet adds one history entry, so the browser's Back button (and the
  // Android back gesture) closes the sheet instead of leaving v2. Changes made
  // while a sheet is already open (stepping templates, opening another menu
  // section) replace that entry rather than stacking more. The entry keeps the
  // router's own history state, so Next.js still recognises it on Back.
  const writeHistory = useCallback((target: V2Target | null, mode: "push" | "replace") => {
    try {
      const url = window.location.pathname + window.location.search + hashFor(target);
      if (mode === "push") window.history.pushState({ ...window.history.state, [V2_SHEET_STATE]: true }, "", url);
      else window.history.replaceState(window.history.state, "", url);
    } catch { /* history unavailable */ }
  }, []);

  const show = useCallback(
    (next: NonNullable<Sheet>, target: V2Target) => {
      writeHistory(target, sheetRef.current ? "replace" : "push");
      apply(next);
    },
    [apply, writeHistory],
  );
  const openDetail = useCallback(
    (index: number) => show({ kind: "detail" }, { kind: "detail", slug: slugs[index] }),
    [show, slugs],
  );
  const openMenu = useCallback(
    (section: V2Section | null) => show({ kind: "menu", section }, { kind: "menu", section }),
    [show],
  );
  const closeSheet = useCallback(() => {
    if (!sheetRef.current) return;
    apply(null);
    try {
      if (window.history.state?.[V2_SHEET_STATE]) window.history.back(); // undo the entry opening pushed
      else if (isV2Hash(window.location.hash, slugs)) writeHistory(null, "replace"); // opened by a link: just clear the hash
    } catch { /* history unavailable */ }
  }, [apply, slugs, writeHistory]);

  // Page background and scroll lock live on <html>, set from here rather than
  // with :has(), which older and in-app browsers do not support.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("v2-on");
    return () => root.classList.remove("v2-on", "v2-lock");
  }, []);
  const sheetOpen = sheet !== null;
  useEffect(() => {
    document.documentElement.classList.toggle("v2-lock", sheetOpen);
  }, [sheetOpen]);

  // The address bar is the source of truth: a link to #menu, #scope, #ai-support,
  // #video or #try-<template>, the Back/Forward buttons, and anything that
  // clears the hash all land here and open or close the matching view.
  useEffect(() => {
    const sync = () => {
      const target = parseV2Hash(window.location.hash, slugs);
      if (!target) {
        if (sheetRef.current) apply(null);
        return;
      }
      if (target.kind === "detail") {
        goTo(slugs.indexOf(target.slug), false);
        apply({ kind: "detail" });
      } else {
        apply({ kind: "menu", section: target.section });
      }
    };
    sync();
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, [slugs, goTo, apply]);

  // Moving between templates inside the detail sheet keeps the deck behind it in step.
  function stepDetail(delta: number) {
    const next = stepIndex(active, delta, cards.length);
    if (next === active) return;
    goTo(next, false);
    writeHistory({ kind: "detail", slug: slugs[next] }, "replace");
  }

  const card = cards[active];
  const prev = cards[active - 1];
  const next = cards[active + 1];
  // Enquiries from the top bar and the phone bar are about the card in focus
  // and keep the way back to this page.
  const enquireHref = withV2Context(card.requestHref, name);
  const menuCopy = useMemo(
    () => ({
      ...copy,
      links: copy.links.map((l) =>
        l.v2 ? { ...l, href: withV2Context(l.href.endsWith("/request") ? card.requestHref : l.href, name) } : l,
      ),
    }),
    [copy, card.requestHref, name],
  );
  const detailOpen = sheet?.kind === "detail";
  const menuOpen = sheet?.kind === "menu";

  return (
    <div className="ws-page v2" dir={localeDir(locale)} lang={locale}>
      <header className="v2-top">
        <div className="v2-top-in">
          <Link href={v2Path(locale)} className="v2-logo" aria-label="SourceRating Studio">
            <span className="v2-logo-mark" aria-hidden="true">S.</span>
            <span className="v2-logo-word">SourceRating Studio</span>
          </Link>
          <div className="v2-top-actions">
            <LocaleSwitcher locale={locale} searchLabel={copy.langSearch} selectLabel={copy.langSelect} />
            <button type="button" className="v2-btn" onClick={() => openMenu(null)} aria-haspopup="dialog">
              <Menu size={18} aria-hidden="true" />
              {copy.menu}
            </button>
            <Link href={enquireHref} className="v2-btn v2-btn-primary">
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
            <Link href={enquireHref}>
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
          <Link href={withV2Context(card.requestHref, name)} className="v2-btn">
            {copy.enquire}
          </Link>
          <a href={withV2Context(card.demoHref, name)} className="v2-btn v2-btn-primary">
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
            copy={menuCopy}
            video={video}
            section={sheet?.kind === "menu" ? sheet.section : null}
            onSection={(section) => show({ kind: "menu", section }, { kind: "menu", section })}
          />
        </div>
      </V2Sheet>
    </div>
  );
}
