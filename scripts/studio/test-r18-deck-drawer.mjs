// Regression tests for R18: template swipe deck (one card per template, tap to
// open), long supporting text moved into drawers, and the Menu in the phone
// bottom bar. Source-level checks, no browser.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { LOCALE_CODES } from "../../src/lib/studio/i18n.ts";
import { getGrowth } from "../../src/lib/studio/growth-i18n.ts";

const root = new URL("../../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8").replace(/\r\n/g, "\n");
const css = read("src/app/studio/studio.css");
const r18 = css.slice(css.indexOf("R18: template deck"));
const landing = read("src/components/studio/StudioLanding.tsx");
const feed = read("src/components/studio/StudioFeed.tsx");

test("R18-1: the feed is one card per template, with only name, style, one line and Open", () => {
  assert.match(landing, /return FEED_ORDER\.map\(\(slug\) =>/);
  assert.doesNotMatch(landing, /KIND_ROTATION|FeedCardKind|FEED_PHOTO|TOOL_PALETTE|TOOL_READOUT/, "the four-tiles-per-template feed is gone");
  for (const cls of ["sf-title", "sf-sub", "sf-tags", "sf-open"]) assert.ok(feed.includes(`className="${cls}"`), cls);
  assert.match(feed, /\{labels\.open\}/);
  assert.doesNotMatch(feed, /sf-tool|sf-badge|ChipRow|labels\.industries|fIndustry/, "no tool tiles, badges or filter rows");
  // The whole card is a single link to the template's demo, carrying the company name.
  assert.match(feed, /<a href=\{withCompany\(card\.href, name\)\} data-slug=\{card\.slug\}>/);
});

test("R18-2: the deck swipes with snap, tracks the active card and works by keyboard, buttons and dots", () => {
  assert.match(css, /\.sf-deck\{[^}]*display:flex[^}]*overflow-x:auto[^}]*scroll-snap-type:x mandatory/);
  assert.match(css, /\.sf-slide\{[^}]*scroll-snap-align:center;scroll-snap-stop:always/);
  assert.match(feed, /deck\.addEventListener\("scroll", onScroll, \{ passive: true \}\)/);
  assert.match(feed, /requestAnimationFrame/);
  assert.match(feed, /deck\.removeEventListener\("scroll", onScroll\)/);
  // Direction-agnostic: positions come from bounding boxes, never from a signed scrollLeft.
  assert.match(feed, /getBoundingClientRect/);
  assert.match(feed, /direction === "rtl"/);
  assert.match(feed, /prefers-reduced-motion: reduce/);
  assert.match(feed, /tabIndex=\{0\} aria-label=\{labels\.deck\} onKeyDown=\{onKeyDown\}/);
  assert.match(feed, /className="sf-nav sf-prev"/);
  assert.match(feed, /className="sf-nav sf-next"/);
  assert.match(feed, /aria-current=\{i === active \? "true" : undefined\}/);
  // Arrow buttons are a desktop aid; phones swipe.
  assert.match(css, /\.sf-nav\{display:none\}/);
  assert.match(r18, /@media\(min-width:769px\)\{[^@]*\.sf-nav\{display:grid/);
  assert.match(css, /\[dir="rtl"\] \.sf-open-ic,\[dir="rtl"\] \.sf-nav svg\{transform:scaleX\(-1\)\}/);
});

test("R18-3: portrait phone screenshot on phones, landscape desktop screenshot elsewhere", () => {
  assert.match(feed, /<source media="\(max-width: 768px\)" srcSet=\{card\.imgMobile\}/);
  assert.match(landing, /imgDesktop: `\/studio-previews\/\$\{tpl\.slug\}-desktop\.jpg`/);
  assert.match(landing, /imgMobile: `\/studio-previews\/\$\{tpl\.slug\}-mobile\.jpg`/);
  assert.match(css, /\.sf-media img\{[^}]*aspect-ratio:390\/470/);
  assert.match(r18, /@media\(min-width:769px\)\{[^@]*\.sf-media img\{aspect-ratio:960\/427/);
});

test("R18-4: positioning line stays under the deck: samples are a starting point, not an industry limit", () => {
  assert.match(landing, /<StudioFeed cards=\{cards\} labels=\{feedLabels\} \/>\s*<p className="st-feed-lead">\{growth\.feedLead\}<\/p>/);
  assert.match(getGrowth("en").feedLead, /not industry limits/);
});

test("R18-5: scope, extras, payment and the growth explanation live in drawers", () => {
  const drawer = read("src/components/studio/InfoDrawer.tsx");
  assert.match(drawer, /<dialog/);
  assert.match(drawer, /showModal\(\)/);
  assert.match(drawer, /hashchange/);
  assert.match(drawer, /replaceState/, "closing clears the hash so the same link can reopen it");
  assert.match(drawer, /aria-labelledby/);
  const pricing = read("src/components/studio/StudioPricing.tsx");
  assert.match(pricing, /<InfoDrawer id="included"/);
  assert.ok(pricing.indexOf("<InfoDrawer") < pricing.indexOf('className="sp-sow"'), "included/excluded sit inside the drawer");
  assert.ok(pricing.indexOf("<InfoDrawer") < pricing.indexOf("STUDIO_EMAIL}?subject=${encodeURIComponent(`Studio quote - ${market.code}"), "contact line is inside the drawer");
  assert.match(pricing, /<p className="sp-note">\{ext\.pxNote\}<\/p>/, "the reference-price disclosure stays visible");
  const growth = read("src/components/studio/StudioGrowth.tsx");
  assert.match(growth, /<InfoDrawer id="platform-more"/);
  const open = growth.indexOf("<InfoDrawer");
  for (const cls of ['className="sg-lead"', 'className="sg-grid"', 'className="sg-video"', "sp-sow sg-sow", 'className="sg-pay"']) {
    assert.ok(growth.indexOf(cls) > open, `${cls} is inside the drawer`);
  }
  assert.match(growth, /className="sg-brief"/);
  // The landing no longer prints the add-ons note in the page flow.
  assert.doesNotMatch(landing, /<p className="st-note">/);
  assert.match(css, /\.id-dialog\[open\]\{display:flex;align-items:flex-end/);
  assert.match(r18, /@media\(min-width:769px\)\{\s*\.id-dialog\[open\]\{align-items:stretch;justify-content:flex-end\}/);
  assert.match(css, /\.id-dialog::backdrop/);
  assert.match(css, /\.id-body \.sg-grid\{grid-template-columns:1fr\}/);
});

test("R18-6: the Menu moved into the thumb zone; header menu is gone from the landing", () => {
  const items = landing.slice(landing.indexOf("const barItems"), landing.indexOf("return (\n    <div className=\"ws-page st has-ab\""));
  const order = ["templates", "pricing", "lang", "menu", "enquire"].map((k) => items.indexOf(`key: "${k}"`));
  assert.ok(order.every((n) => n > 0) && [...order].sort((a, b) => a - b).join() === order.join(), "Templates, Pricing, Language, Menu, Enquire in that order");
  assert.match(items, /<MobileMenu menuLabel=\{t\.dMenu\} closeLabel=\{t\.dMenu\} links=\{menuLinks\} variant="bar" \/>/);
  assert.equal((landing.match(/<MobileMenu/g) ?? []).length, 1, "only the bar carries the menu");
  for (const href of ['"#included"', '"#platform-more"', "/request`", "/privacy`", "/credits`"]) assert.ok(landing.includes(href), `menu link ${href}`);
  const menu = read("src/components/studio/MobileMenu.tsx");
  assert.match(menu, /variant === "bar" \? "st-mobile-menu st-menu-bar"/);
  assert.match(menu, /mousedown/, "outside click closes the sheet");
  assert.match(r18, /\.ab \.st-menu-panel\{position:fixed;inset-inline:12px;top:auto;bottom:calc\(76px \+ env\(safe-area-inset-bottom\)\)/);
  assert.match(r18, /\.ab \.st-menu-label\{position:static/, "the label is visible in the bar even at 480px and below");
});

test("R18-7: drawer and deck CSS use logical properties only", () => {
  assert.doesNotMatch(r18, /(?:margin|padding)-(?:left|right)|[^-]left:|[^-]right:/);
});

test("R18-8: new strings exist in all 13 locales and are localized", () => {
  const en = getGrowth("en");
  assert.equal(en.swOpen, "Open");
  assert.equal(en.swClose, "Close");
  assert.match(en.termsT, /payment/i);
  const scripts = { zh: /[一-鿿]/, ar: /[؀-ۿ]/, fa: /[؀-ۿ]/, ur: /[؀-ۿ]/, ru: /[Ѐ-ӿ]/, th: /[฀-๿]/ };
  for (const code of LOCALE_CODES) {
    const g = getGrowth(code);
    for (const k of ["swOpen", "swClose", "termsT"]) {
      assert.ok(typeof g[k] === "string" && g[k].length >= 2, `${code}.${k} present`);
      if (code !== "en") assert.notEqual(g[k], en[k], `${code}.${k} is localized`);
      if (scripts[code]) assert.match(g[k], scripts[code], `${code}.${k} uses the locale script`);
    }
  }
});
