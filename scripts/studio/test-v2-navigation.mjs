// Regression tests for the v2 navigation round (R20): Back closes a panel before
// it leaves v2, links out of v2 keep the context and offer a way back, the deck's
// "current card" never flickers, and nothing depends on :has(). Source-level
// checks plus the pure helpers; no browser.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { LOCALE_CODES } from "../../src/lib/studio/i18n.ts";
import { getGrowth } from "../../src/lib/studio/growth-i18n.ts";
import { FEED_ORDER } from "../../src/lib/studio/catalog.ts";
import {
  activeWhileScrolling,
  hashFor,
  isFromV2,
  nearestIndex,
  parseV2Hash,
  v2Path,
  v2ReturnHref,
  withV2Context,
} from "../../src/lib/studio/v2.ts";

const root = new URL("../../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8").replace(/\r\n/g, "\n");
const exp = read("src/components/studio/v2/V2Experience.tsx");
const deck = read("src/components/studio/v2/useDeck.ts");
const back = read("src/components/studio/v2/V2Return.tsx");
const assemble = read("src/components/studio/v2/StudioV2.tsx");
const switcher = read("src/components/studio/LocaleSwitcher.tsx");
const css = read("src/app/studio/v2.css");
const studioCss = read("src/app/studio/studio.css");

test("N-1: opening a panel pushes one history entry; Back closes the panel, not v2", () => {
  // Opening pushes (keeping the router's own history state); changes while open replace.
  assert.match(exp, /pushState\(\{ \.\.\.window\.history\.state, \[V2_SHEET_STATE\]: true \}, "", url\)/);
  assert.match(exp, /replaceState\(window\.history\.state, "", url\)/);
  assert.match(exp, /writeHistory\(target, sheetRef\.current \? "replace" : "push"\)/);
  assert.doesNotMatch(exp, /replaceState\(null/, "never wipes the router's history state");
  // Stepping templates inside the sheet does not stack entries.
  assert.match(exp, /writeHistory\(\{ kind: "detail", slug: slugs\[next\] \}, "replace"\)/);
  // Back / Forward and hash edits all end in one handler that opens or closes the view.
  assert.match(exp, /addEventListener\("popstate", sync\)/);
  assert.match(exp, /addEventListener\("hashchange", sync\)/);
  assert.match(exp, /removeEventListener\("popstate", sync\)/);
  assert.match(exp, /if \(!target\) \{\s*if \(sheetRef\.current\) apply\(null\);\s*return;\s*\}/, "an emptied hash closes the open panel");
  // Closing from the UI (X, Escape, backdrop, Android back) undoes only an entry we pushed.
  assert.match(exp, /if \(window\.history\.state\?\.\[V2_SHEET_STATE\]\) window\.history\.back\(\)/);
  assert.match(exp, /else if \(isV2Hash\(window\.location\.hash, slugs\)\) writeHistory\(null, "replace"\)/);
  // Idempotent: a popstate-driven close fires the dialog's close event once more and must do nothing.
  assert.match(exp, /closeSheet = useCallback\(\(\) => \{\s*if \(!sheetRef\.current\) return;\s*apply\(null\);/);
  // The dialog's close event (Escape, close watcher, backdrop) is wired to the same close.
  assert.match(exp, /<V2Sheet open=\{detailOpen\} onClose=\{closeSheet\}/);
  assert.match(exp, /<V2Sheet open=\{aiOpen\} onClose=\{closeSheet\}/);
  assert.match(read("src/components/studio/v2/V2Sheet.tsx"), /if \(openRef\.current\) onClose\(\)/);
  assert.match(read("src/components/studio/v2/V2Sheet.tsx"), /showModal\(\)/, "modal dialogs get the browser's close watcher for the Android back gesture");
});

test("N-2: hash <-> view mapping keeps working with history", () => {
  assert.equal(hashFor({ kind: "detail", slug: "trading" }), "#try-trading");
  assert.deepEqual(parseV2Hash(hashFor({ kind: "ai" }), FEED_ORDER), { kind: "ai" });
  assert.deepEqual(parseV2Hash("#menu", FEED_ORDER), { kind: "ai" }, "the former menu hash maps to Smart site");
  assert.deepEqual(parseV2Hash("#video", FEED_ORDER), { kind: "ai" }, "so does the former video hash");
  assert.equal(parseV2Hash("", FEED_ORDER), null, "no hash means nothing open");
});

test("N-3: the logo and every way out of v2 keep the v2 context", () => {
  assert.match(exp, /<Link href=\{home\} prefetch=\{false\} className="v2-logo"/);
  assert.doesNotMatch(exp, /<Link href=\{prefix\} className="v2-logo"/);
  // Top bar, phone bar and sheet footer: enquiry for the focused card, demo for the focused card, both with context.
  // Enquiry opens as a v2 sheet from the top bar, the phone bar and the detail footer; the sample is a v2 sub-route.
  assert.equal((exp.match(/onClick=\{\(\) => openEnquiry\(\)\}/g) ?? []).length, 2, "top bar and phone bar (the Smart site view has its own onEnquire)");
  assert.match(exp, /onAsk=\{\(\) => openEnquiry\(card\.slug, true\)\}/);
  assert.match(exp, /<a href=\{withCompany\(card\.sampleHref, name\)\} className="v2-btn v2-btn-primary"/);
  // The views (Smart site, pricing, enquiry, privacy, credits) are v2 views, never classic routes.
  // Pricing and the enquiry are in the top bar and the phone bar, not repeated under the stage.
  assert.doesNotMatch(assemble, /target: \{ kind: "pricing" \}|target: \{ kind: "enquiry"/);
  assert.match(assemble, /navPrivacy, target: \{ kind: "info", page: "privacy" \}/);
  assert.match(assemble, /creditsLink, target: \{ kind: "info", page: "credits" \}/);
  assert.match(exp, /<V2AiBody copy=\{copy\} video=\{video\} onEnquire=\{\(\) => openEnquiry\(\)\} \/>/);
});

test("N-4: withV2Context / isFromV2 / v2ReturnHref", () => {
  assert.equal(withV2Context("/studio/en/request?template=trading", "Acme & Co"), "/studio/en/request?template=trading&from=v2&company=Acme+%26+Co");
  assert.equal(withV2Context("/studio/en/demo/trading"), "/studio/en/demo/trading?from=v2");
  assert.equal(withV2Context("/studio/en/demo/trading", "A"), "/studio/en/demo/trading?from=v2&company=A");
  assert.equal(withV2Context("/x?from=v2&company=old", "New"), "/x?from=v2&company=New", "no duplicate params");
  assert.equal(withV2Context("/x?template=a#frag", ""), "/x?template=a&from=v2#frag");
  // The company survives the round trip through URLSearchParams (what DemoCompany reads).
  const url = new URL(withV2Context("/d", "Ünï Co. (Asia) & Sons"), "https://x.test");
  assert.equal(url.searchParams.get("company"), "Ünï Co. (Asia) & Sons");
  assert.equal(url.searchParams.get("from"), "v2");

  assert.equal(isFromV2("?from=v2"), true);
  assert.equal(isFromV2("?template=trading&from=v2&company=A"), true);
  assert.equal(isFromV2(""), false);
  assert.equal(isFromV2("?from=other"), false);
  assert.equal(isFromV2("", "1"), true, "remembered for the session");
  assert.equal(isFromV2("", null), false);

  assert.equal(v2ReturnHref("en", "trading", FEED_ORDER), "/studio/en/v2#card-trading", "back to the card, with no panel over it");
  assert.equal(v2ReturnHref("ar", "construction-steel", FEED_ORDER), "/studio/ar/v2#card-construction-steel");
  assert.equal(v2ReturnHref("zh", "not-a-template", FEED_ORDER), v2Path("zh"), "unknown template: just the v2 page");
  assert.equal(v2ReturnHref("zh", "", FEED_ORDER), "/studio/zh/v2");
  assert.equal(v2ReturnHref("zh", null, FEED_ORDER), "/studio/zh/v2");
});

test("N-5: enquiry, privacy, credits and demo pages offer a way back to the v2 preview", () => {
  assert.match(back, /isFromV2\(window\.location\.search\)/);
  assert.match(back, /sessionStorage\.setItem\(V2_RETURN_KEY, "1"\)/);
  assert.match(back, /export function V2ReturnBar\(/);
  assert.match(back, /export function StudioBackLink\(/);
  assert.match(back, /if \(!fromV2\) return null/);
  assert.match(back, /v2ReturnHref\(locale, slug \?\? template, SLUGS\)/);
  assert.match(back, /useSyncExternalStore\(noop, readFromV2, \(\) => false\)/, "static HTML never shows it; it appears after hydration");
  assert.match(read("src/app/studio/[locale]/request/page.tsx"), /<V2ReturnBar locale=\{code\} label=\{getGrowth\(code\)\.v2Back\} \/>/);
  const info = read("src/components/studio/InfoPages.tsx");
  assert.match(info, /<V2ReturnBar locale=\{locale\} label=\{getGrowth\(locale\)\.v2Back\} \/>/);
  const demo = read("src/components/studio/DemoSite.tsx");
  assert.equal((demo.match(/<StudioBackLink /g) ?? []).length, 3, "demo strip, phone bar and footer exits");
  assert.doesNotMatch(demo, /<a href=\{prefix\}/, "no plain exit link back to the classic page left");
  assert.match(demo, /slug=\{tpl\.slug\}/);
  assert.match(studioCss, /\.v2-return\{/);
  assert.match(studioCss, /\[dir="rtl"\] \.v2-return-ic\{transform:scaleX\(-1\)\}/);
});

test("N-6: the label comes from the dictionary in all 13 locales", () => {
  assert.equal(getGrowth("zh").v2Back, "返回模板");
  assert.equal(getGrowth("en").v2Back, "Back to templates");
  const seen = new Set();
  for (const code of LOCALE_CODES) {
    const label = getGrowth(code).v2Back;
    assert.ok(typeof label === "string" && label.length >= 4, `${code}.v2Back`);
    assert.doesNotMatch(label, /v2|preview/i, `${code} does not name the internal v2 preview`);
    seen.add(label);
  }
  assert.equal(seen.size, 13, "every locale has its own wording");
  assert.doesNotMatch(back, />\s*[A-Za-z][A-Za-z .,'&-]*[A-Za-z]\s*</, "no literal text between tags");
});

test("N-7: switching language stays on the v2 route and keeps the open view", () => {
  assert.match(switcher, /parts\[1\] === "demo" \|\| parts\[1\] === "request" \|\| parts\[1\] === "v2"/);
  assert.match(switcher, /window\.location\.search \+ window\.location\.hash/);
  assert.match(read("src/app/studio/v2/page.tsx"), /v2Path\(target\) \+ window\.location\.search \+ window\.location\.hash/);
  assert.match(read("src/app/studio/v2/page.tsx"), /localStorage\.getItem\("sr-studio-locale"\)/);
});

test("N-8: the deck's current card is locked to the target while code-driven scrolling settles", () => {
  assert.equal(nearestIndex([0, 100, 200, 300], 140), 1);
  assert.equal(nearestIndex([0, 100, 200, 300], 151), 2);
  assert.equal(nearestIndex([-300, -200, -100, 0], -190), 1, "negative centres (RTL) work the same");
  assert.equal(nearestIndex([], 5), 0);
  // A smooth scroll to slide 4 passes slides 1..3: the highlight stays on 4 throughout, then follows the measurement.
  const passing = [0, 1, 2, 3, 4].map((measured) => activeWhileScrolling(measured, 4));
  assert.deepEqual(passing, [4, 4, 4, 4, 4]);
  assert.equal(activeWhileScrolling(2, null), 2);
  assert.equal(activeWhileScrolling(0, 0), 0, "target 0 is a real target, not 'none'");

  assert.match(deck, /pendingRef\.current = index/);
  assert.match(deck, /activeWhileScrolling\(measure\(\), pendingRef\.current\)/);
  assert.match(deck, /addEventListener\("scrollend", settle\)/, "settles on scrollend where supported");
  assert.match(deck, /SETTLE_MS/, "and by a quiet period elsewhere");
  assert.match(deck, /addEventListener\("wheel", release/);
  assert.match(deck, /addEventListener\("touchmove", release/);
  assert.match(deck, /Math\.abs\(delta\) > 1/, "no lock when the slide is already centred (no scroll event would clear it)");
  assert.match(deck, /setActive\(index\);\s*\}, \[\]\)/, "the chosen slide is active immediately, so Open uses it");
  assert.match(deck, /removeEventListener\("scrollend", settle\)/);
  assert.match(deck, /window\.clearTimeout\(timerRef\.current\)/);
});

test("N-9: the highlighted card links to its sample; a tap on another card only centres it", () => {
  assert.match(exp, /onClickCapture=\{\(e\) => \{\s*if \(i === active\) return;[\s\S]*?e\.preventDefault\(\);\s*e\.stopPropagation\(\);\s*goTo\(i\);/);
  assert.match(exp, /data-view-sample=""/);
  assert.doesNotMatch(exp, /openDetail\(active\)/);
  assert.match(exp, /const card = cards\[active\]/);
  assert.match(exp, /data-active=\{i === active \? "" : undefined\}/);
  assert.match(exp, /aria-current=\{i === active \? "true" : undefined\}/);
});

test("N-9b: the position dots are above the stage, so taps on them reach the buttons", () => {
  // The deck's bottom padding overlaps the dots (negative margin) and the stage is positioned.
  assert.match(css, /\.v2-deck\{[^}]*margin:0 0 -30px/);
  assert.match(css, /\.v2-stage\{[^}]*position:relative/);
  assert.match(css, /\.v2-dots\{position:relative;z-index:1;/);
});

test("N-10: the site header and footer are hidden without :has()", () => {
  assert.doesNotMatch(studioCss, /body:has\(\.ws-page\)/);
  assert.doesNotMatch(css, /:has\(/);
  const layout = read("src/app/studio/layout.tsx");
  assert.match(layout, /body>\.editorial-header,body>\.editorial-footer\{display:none\}/);
  assert.match(layout, /<style>\{HIDE_SITE_CHROME\}<\/style>/);
  // v2: background and scroll lock are classes on <html>, set from the component.
  assert.match(css, /html\.v2-on\{background:#f6f4ef\}/);
  assert.match(css, /html\.v2-lock\{overflow:hidden\}/);
  assert.match(exp, /classList\.add\("v2-on"\)/);
  assert.match(exp, /classList\.toggle\("v2-lock", sheetOpen\)/);
  assert.match(exp, /classList\.remove\("v2-on", "v2-lock"\)/);
  assert.match(read("src/app/studio/[locale]/v2/page.tsx"), /html\{background:#f6f4ef\}/, "canvas colour before hydration");
});

test("N-11: the main entry is indexable in production, previews stay noindex, no external URLs added", () => {
  const page = read("src/app/studio/[locale]/v2/page.tsx");
  assert.match(page, /robots: \{ index: !STUDIO_PREVIEW_BUILD, follow: !STUDIO_PREVIEW_BUILD \}/);
  assert.match(page, /STUDIO_PREVIEW_BUILD/);
  assert.match(read("scripts/studio/deploy-pages.mjs"), /PROJECT = "sr-studio-preview"/);
  assert.match(read("scripts/studio/preview-isolation.mjs"), /X-Robots-Tag: noindex/);
  assert.doesNotMatch(back + deck, /https?:\/\//);
  assert.match(read("package.json"), /test-v2-navigation\.mjs/);
});
