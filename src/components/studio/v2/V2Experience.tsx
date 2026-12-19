"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { ArrowUpRight, Calculator, ChevronLeft, ChevronRight, Mail, Newspaper, Sparkles, Tag, X } from "lucide-react";
import { EMPTY_CART, type CartState } from "@/lib/studio/cart";
import { cleanCompanyInput, COMPANY_KEY, sanitizeCompany, withCompany } from "@/lib/studio/company";
import { localeDir } from "@/lib/studio/i18n";
import { STUDIO_HAS_SITE } from "@/lib/studio/preview-mode";
import { cardFromHash, hashFor, isV2Hash, parseV2Hash, stepIndex, v2Path, V2_TALL_IMAGE_MEDIA, type V2Target } from "@/lib/studio/v2";
import { DemoTool } from "../DemoTool";
import { LocaleSwitcher } from "../LocaleSwitcher";
import { SrStudioMark } from "./SrStudioMark";
import type { TemplateSlug } from "@/lib/studio/core";
import type { V2Props } from "./types";
import { V2Enquiry } from "./V2Enquiry";
import { V2Info } from "./V2Info";
import { V2AiBody } from "./V2AiBody";
import { CartBar } from "./V2Cart";
import { V2Pricing } from "./V2Pricing";
import { V2Sheet } from "./V2Sheet";
import { useDeck } from "./useDeck";

// What is open on top of the deck: a template, or one of the views (Smart site,
// pricing, enquiry, privacy / photo credits). All of them are sheets of this one
// page, driven by the address bar's hash.
type Sheet = V2Target | null;

// Marks the history entry that opening a sheet pushed, so closing knows to undo it.
const V2_SHEET_STATE = "v2Sheet";

// Channel names are brand names: the same in every language.
const INSIGHT = { channel: "SR Insight", short: "Insight" };
const STUDIO = "SR Studio";
const INDUSTRIAL_HEADINGS: Record<string, string> = {
  en: "Websites for industrial businesses",
  es: "Sitios web para empresas industriales",
  zh: "面向工业企业的网站",
  ar: "مواقع إلكترونية للشركات الصناعية",
  fa: "وب‌سایت برای کسب‌وکارهای صنعتی",
  ru: "Сайты для промышленных компаний",
  th: "เว็บไซต์สำหรับธุรกิจอุตสาหกรรม",
  pt: "Sites para empresas industriais",
  fr: "Sites web pour entreprises industrielles",
  tr: "Sanayi işletmeleri için web siteleri",
  ur: "صنعتی کاروبار کے لیے ویب سائٹس",
  id: "Situs web untuk bisnis industri",
  vi: "Website cho doanh nghiệp công nghiệp",
};

const noop = () => () => {};
// The company name the visitor typed: kept in the session, and also carried in `?company=`
// by links from the full sample site, so it survives a new tab or blocked storage.
function readStored(): string {
  try {
    const fromUrl = sanitizeCompany(new URLSearchParams(window.location.search).get("company"));
    if (fromUrl) {
      try { window.sessionStorage.setItem(COMPANY_KEY, fromUrl); } catch { /* storage unavailable */ }
      return fromUrl;
    }
    return sanitizeCompany(window.sessionStorage.getItem(COMPANY_KEY));
  } catch {
    return "";
  }
}

// An independent, app-style way into the Studio templates. One full-height
// stage: a swipeable deck of template cards. Each
// card opens its full sample site directly; its calculator opens in a compact
// panel; the arrows and dots only move the deck. There is no menu: Smart site, the
// priced entry ("from $890"), the language and the free preview are the four
// actions, in the top bar and in the phone bar. Smart site holds
// the walkthrough video and AI Smart Support, Pricing holds the scope, extras and
// payment terms, and these, the enquiry and the privacy / credits pages (small links
// under the stage) are sheets of the same page. Nothing in here links to a classic
// page. On phones and on tablets / unfolded foldables the actions live in a floating
// bar at the bottom.
export function V2Experience({ locale, cards, copy, ext, cart: cartCopy, video, email, styleNamesEn, manualIntake }: V2Props) {
  const slugs = useMemo(() => cards.map((c) => c.slug), [cards]);
  const { deckRef, active, goTo, onKeyDown } = useDeck(cards.length);
  const [sheet, setSheet] = useState<Sheet>(null);
  // Everything chosen in the pricing view (add-ons, languages, email, web address, care).
  // The enquiry reads the same cart, so the choices travel into the mail.
  const [cart, setCart] = useState<CartState>(EMPTY_CART);

  const stored = useSyncExternalStore(noop, readStored, () => "");
  const [typed, setTyped] = useState<string | null>(null);
  const company = typed ?? stored;
  const name = company.trim();
  // SR Studio's home is "/" for English; other languages keep their own address.
  const home = STUDIO_HAS_SITE && locale === "en" ? "/" : v2Path(locale);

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
  // while a sheet is already open (stepping templates, switching to another
  // view) replace that entry rather than stacking more. The entry keeps the
  // router's own history state, so Next.js still recognises it on Back.
  const writeHistory = useCallback((target: V2Target | null, mode: "push" | "replace") => {
    try {
      const url = window.location.pathname + window.location.search + hashFor(target);
      if (mode === "push") window.history.pushState({ ...window.history.state, [V2_SHEET_STATE]: true }, "", url);
      else window.history.replaceState(window.history.state, "", url);
    } catch { /* history unavailable */ }
  }, []);

  const show = useCallback(
    (target: V2Target) => {
      writeHistory(target, sheetRef.current ? "replace" : "push");
      apply(target);
    },
    [apply, writeHistory],
  );
  const openDetail = useCallback((index: number) => show({ kind: "detail", slug: slugs[index] }), [show, slugs]);
  const openAi = useCallback(() => show({ kind: "ai" }), [show]);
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

  // The address bar is the source of truth: a link to #ai (or the older #menu and
  // #video) or #try-<template>, the Back/Forward buttons, and anything that clears
  // the hash all land here and open or close the matching view.
  useEffect(() => {
    const sync = () => {
      const back = cardFromHash(window.location.hash, slugs);
      if (back) {
        // Back from a sample page: centre its card and leave the address clean.
        goTo(slugs.indexOf(back), false);
        writeHistory(null, "replace");
        if (sheetRef.current) apply(null);
        return;
      }
      const target = parseV2Hash(window.location.hash, slugs);
      if (!target) {
        if (sheetRef.current) apply(null);
        return;
      }
      // A link to a template (detail or enquiry) brings that card to the centre of the deck.
      const focus = target.kind === "detail" || target.kind === "enquiry" ? target.slug : null;
      if (focus && slugs.includes(focus)) goTo(slugs.indexOf(focus), false);
      // An older hash (#menu, #video, #scope) is rewritten to the one it now maps to.
      if (window.location.hash !== hashFor(target)) writeHistory(target, "replace");
      apply(target);
    };
    sync();
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, [slugs, goTo, apply, writeHistory]);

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
  // Enquiries from the top bar, the phone bar and the template sheet are about the
  // card in focus; the enquiry view lets the visitor pick another template.
  const openEnquiry = (slug: string | null = card.slug, quote = false) => show(quote ? { kind: "enquiry", slug, quote: true } : { kind: "enquiry", slug });
  const enquirySlug = (sheet?.kind === "enquiry" && sheet.slug) || card.slug;
  const quoting = sheet?.kind === "enquiry" && sheet.quote === true;
  const infoPage = sheet?.kind === "info" ? sheet.page : "privacy";
  const detailOpen = sheet?.kind === "detail";
  const aiOpen = sheet?.kind === "ai";
  const pricingOpen = sheet?.kind === "pricing";
  const enquiryOpen = sheet?.kind === "enquiry";
  const infoOpen = sheet?.kind === "info";

  return (
    <div className="ws-page v2" dir={localeDir(locale)} lang={locale}>
      <header className="v2-top">
        <div className="v2-top-in">
          <Link href={home} prefetch={false} className="v2-logo" aria-label="SourceRating Studio">
            <SrStudioMark size={34} className="v2-logo-mark" />
            <span className="v2-logo-word" aria-hidden="true">
              <span className="v2-logo-sr">SR</span>
              <span className="v2-logo-studio">Studio</span>
            </span>
          </Link>
          {STUDIO_HAS_SITE && (
            <nav aria-label={`${INSIGHT.channel} · ${STUDIO}`} className="v2-switch">
              {/* Full page loads, so Studio's document styles never carry over to SR Insight. */}
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a href="/blog">{INSIGHT.channel}</a>
              <a href={home} aria-current="page">{STUDIO}</a>
            </nav>
          )}
          <div className="v2-top-actions">
            <button type="button" className="v2-btn" onClick={openAi} aria-haspopup="dialog">
              <Sparkles size={17} aria-hidden="true" />
              {copy.aiNav}
            </button>
            <button type="button" className="v2-btn" onClick={() => show({ kind: "pricing" })} aria-haspopup="dialog">
              <Tag size={17} aria-hidden="true" />
              {copy.fromNav}
            </button>
            <LocaleSwitcher locale={locale} searchLabel={copy.langSearch} selectLabel={copy.langSelect} brand />
            <button type="button" className="v2-btn v2-btn-primary" onClick={() => openEnquiry()} aria-haspopup="dialog">
              {copy.enquire}
            </button>
          </div>
        </div>
      </header>

      <main className="v2-main">
        <h1 className="v2-h1">{INDUSTRIAL_HEADINGS[locale] || INDUSTRIAL_HEADINGS.en}</h1>
        <p className="v2-subheading">{copy.heading}</p>

        <div className="v2-stage">
          <ul className="v2-deck" ref={deckRef} tabIndex={0} aria-label={copy.deck} onKeyDown={onKeyDown}>
            {cards.map((c, i) => (
              <li key={c.slug} className="v2-slide" data-active={i === active ? "" : undefined}>
                <div
                  className="v2-card"
                  data-slug={c.slug}
                  onClickCapture={(e) => {
                    if (i === active) return;
                    // A side card only slides to the centre; its links work once it is there.
                    e.preventDefault();
                    e.stopPropagation();
                    goTo(i);
                  }}
                >
                  <a className="v2-media" href={withCompany(c.sampleHref, name)} tabIndex={-1} aria-hidden="true" draggable={false}>
                    <picture>
                      <source media={V2_TALL_IMAGE_MEDIA} srcSet={c.imgMobile} width={390} height={550} />
                      <img src={c.imgDesktop} alt="" width={960} height={427} loading={i === 0 ? "eager" : "lazy"} fetchPriority={i === 0 ? "high" : undefined} decoding="async" draggable={false} />
                    </picture>
                  </a>
                  <div className="v2-meta">
                    <div className="v2-meta-text">
                      <span className="v2-title">{c.title}</span>
                      <span className="v2-sub">{c.sub}</span>
                      <span className="v2-tags">
                        {c.styles.map((tag) => (
                          <span key={tag}>{copy.styles[tag]}</span>
                        ))}
                      </span>
                    </div>
                    <div className="v2-card-actions">
                      <button type="button" className="v2-btn" onClick={() => openDetail(i)} aria-haspopup="dialog" data-open-tool="">
                        <Calculator size={16} aria-hidden="true" />
                        <span>{c.toolTitle}</span>
                      </button>
                      <a className="v2-btn v2-btn-primary" href={withCompany(c.sampleHref, name)} data-view-sample="">
                        <span>{copy.viewSample}</span>
                        <ArrowUpRight size={16} aria-hidden="true" className="v2-flip" />
                      </a>
                    </div>
                  </div>
                </div>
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

        <nav className="v2-legal" aria-label={copy.info.privacy}>
          {copy.legal.map((link) => (
            <button key={link.label} type="button" onClick={() => show(link.target)} aria-haspopup="dialog">
              {link.label}
            </button>
          ))}
        </nav>
      </main>

      <nav className="v2-bar" aria-label={copy.barLabel}>
        <ul>
          {STUDIO_HAS_SITE && (
            <li className="v2-bar-insight">
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a href="/blog">
                <Newspaper size={21} aria-hidden="true" />
                <span>{INSIGHT.short}</span>
              </a>
            </li>
          )}
          <li>
            <button type="button" onClick={openAi} aria-haspopup="dialog">
              <Sparkles size={21} aria-hidden="true" />
              <span>{copy.aiNav}</span>
            </button>
          </li>
          <li>
            <button type="button" onClick={() => show({ kind: "pricing" })} aria-haspopup="dialog">
              <Tag size={21} aria-hidden="true" />
              <span>{locale === "en" ? "$890+" : copy.fromBar}</span>
            </button>
          </li>
          <li>
            <LocaleSwitcher locale={locale} searchLabel={copy.langSearch} selectLabel={copy.langSelect} variant="bar" brand />
          </li>
          <li className="v2-bar-primary">
            <button type="button" onClick={() => openEnquiry()} aria-haspopup="dialog">
              <Mail size={21} aria-hidden="true" />
              <span>{copy.enquire}</span>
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
            <div className="v2-dt-tool">
              <DemoTool slug={card.slug as TemplateSlug} ext={ext} title={card.toolTitle} products={card.products} />
            </div>
          </div>
        </div>
        <footer className="v2-sh-foot">
          <button type="button" className="v2-btn v2-btn-quiet" onClick={closeSheet}>
            {copy.close}
          </button>
          <a href={withCompany(card.sampleHref, name)} className="v2-btn v2-btn-primary" data-open-sample="">
            {copy.viewSample}
            <ArrowUpRight size={17} aria-hidden="true" className="v2-flip" />
          </a>
        </footer>
      </V2Sheet>

      <V2Sheet open={aiOpen} onClose={closeSheet} labelledBy="v2-ai-title" className="v2-menu v2-view" lazy>
        <header className="v2-sh-head">
          <h2 id="v2-ai-title">{copy.aiNav}</h2>
          <button type="button" className="v2-ic" onClick={closeSheet} aria-label={copy.close}>
            <X size={20} aria-hidden="true" />
          </button>
        </header>
        <div className="v2-sh-body" tabIndex={-1} data-v2-focus="">
          <V2AiBody copy={copy} video={video} onEnquire={() => openEnquiry()} />
        </div>
      </V2Sheet>

      <V2Sheet open={pricingOpen} onClose={closeSheet} labelledBy="v2-pricing-title" className="v2-menu v2-view" lazy>
        <header className="v2-sh-head">
          <h2 id="v2-pricing-title">{copy.pricing.title}</h2>
          <button type="button" className="v2-ic" onClick={closeSheet} aria-label={copy.close}>
            <X size={20} aria-hidden="true" />
          </button>
        </header>
        <div className="v2-sh-body" tabIndex={-1} data-v2-focus="">
          <V2Pricing dict={cartCopy} cart={cart} onCart={setCart} templateTitle={card.title} styles={card.styles} styleNames={copy.styles} company={name} open={pricingOpen} langIncluded={copy.langIncluded} domainSent={copy.domainSent} />
        </div>
        <footer className="v2-sh-foot v2-cart-foot">
          <CartBar cart={cart} dict={cartCopy} onAsk={() => openEnquiry(card.slug, true)} />
        </footer>
      </V2Sheet>

      <V2Sheet open={enquiryOpen} onClose={closeSheet} labelledBy="v2-enquiry-title" className="v2-menu v2-view">
        <header className="v2-sh-head">
          <h2 id="v2-enquiry-title">{quoting ? cartCopy.ask : copy.enquiry.title}</h2>
          <button type="button" className="v2-ic" onClick={closeSheet} aria-label={copy.close}>
            <X size={20} aria-hidden="true" />
          </button>
        </header>
        <div className="v2-sh-body" tabIndex={-1} data-v2-focus="">
          <V2Enquiry
            locale={locale}
            cards={cards}
            dict={cartCopy}
            cart={cart}
            quote={quoting}
            onEditCart={() => show({ kind: "pricing" })}
            styleNamesEn={styleNamesEn}
            slug={enquirySlug}
            onSlug={(slug) => openEnquiry(slug, quoting)}
            company={company}
            onCompany={updateCompany}
            copy={copy.enquiry}
            companyLabel={copy.companyLabel}
            companyPh={copy.companyPh}
            email={email}
            manualIntake={manualIntake}
            onPrivacy={() => show({ kind: "info", page: "privacy" })}
          />
        </div>
      </V2Sheet>

      <V2Sheet open={infoOpen} onClose={closeSheet} labelledBy="v2-info-title" className="v2-menu v2-view v2-view-wide" lazy>
        <header className="v2-sh-head">
          <h2 id="v2-info-title">{copy.info[infoPage]}</h2>
          <button type="button" className="v2-ic" onClick={closeSheet} aria-label={copy.close}>
            <X size={20} aria-hidden="true" />
          </button>
        </header>
        <div className="v2-sh-body" tabIndex={-1} data-v2-focus="">
          <V2Info locale={locale} page={infoPage} />
        </div>
      </V2Sheet>
    </div>
  );
}
