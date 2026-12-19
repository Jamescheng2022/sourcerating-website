// Regression tests for the independent Studio v2 experience (/studio/{locale}/v2):
// an Apple-style light layout with a swipe deck, full-screen template sheets with
// the working calculators, a phone bottom bar (no menu: Smart site, Pricing, language,
// Enquire) and all long terms in the pricing view.
// Source-level checks plus the pure helpers; no browser.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { LOCALE_CODES, getDict, localeDir } from "../../src/lib/studio/i18n.ts";
import { getExt } from "../../src/lib/studio/ext-i18n.ts";
import { getGrowth } from "../../src/lib/studio/growth-i18n.ts";
import { getCart } from "../../src/lib/studio/cart-i18n.ts";
import { DEMO_VIDEO } from "../../src/lib/studio/demo-video.ts";
import { FEED_ORDER } from "../../src/lib/studio/catalog.ts";
import { COMPANY_MAX, withCompany } from "../../src/lib/studio/company.ts";
import { cardFromHash, hashFor, isV2Hash, parseV2Hash, stepIndex, v2Path } from "../../src/lib/studio/v2.ts";
import { getV2Words, withPrice } from "../../src/lib/studio/v2-copy.ts";
import { enquiryMailto } from "../../src/lib/studio/cart.ts";

const root = new URL("../../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8").replace(/\r\n/g, "\n");
const css = read("src/app/studio/v2.css");
const exp = read("src/components/studio/v2/V2Experience.tsx");
const ai = read("src/components/studio/v2/V2AiBody.tsx");
const pricing = read("src/components/studio/v2/V2Pricing.tsx");
const sheet = read("src/components/studio/v2/V2Sheet.tsx");
const deck = read("src/components/studio/v2/useDeck.ts");
const assemble = read("src/components/studio/v2/StudioV2.tsx");
const page = read("src/app/studio/[locale]/v2/page.tsx");

test("V2-1: an independent route per locale; the classic routes are not replaced", () => {
  assert.ok(existsSync(new URL("src/app/studio/[locale]/v2/page.tsx", root)));
  assert.match(page, /export function generateStaticParams\(\) \{\s*return LOCALES\.map\(\(l\) => \(\{ locale: l\.code \}\)\);/);
  assert.match(page, /robots: \{ index: !STUDIO_PREVIEW_BUILD, follow: !STUDIO_PREVIEW_BUILD \}/);
  assert.match(page, /if \(!isLocale\(locale\)\) notFound\(\)/);
  assert.equal(v2Path("en"), "/studio/en/v2");
  assert.equal(v2Path("ar"), "/studio/ar/v2");
  // The classic landing still renders its own feed, not the v2 experience.
  const landing = read("src/components/studio/StudioLanding.tsx");
  assert.match(landing, /<StudioFeed cards=\{cards\}/);
  assert.doesNotMatch(landing, /V2Experience|StudioV2/);
  const classic = read("src/app/studio/[locale]/page.tsx");
  assert.match(classic, /<StudioLanding locale=\{locale as LocaleCode\} \/>/);
  // /studio/v2 (no language) forwards to the stored or English v2 page.
  const root2 = read("src/app/studio/v2/page.tsx");
  assert.match(root2, /v2Path\(target\)/);
});

test("V2-2: build and deploy scripts require and verify the v2 experience", () => {
  assert.match(read("scripts/studio/build-worker.mjs"), /studio", "en", "v2\.html"/);
  const deploy = read("scripts/studio/deploy-pages.mjs");
  assert.match(deploy, /\/studio\/en\/v2/);
  assert.match(deploy, /noindex/);
  assert.match(deploy, /PROJECT = "sr-studio-preview"/);
  const pkg = JSON.parse(read("package.json"));
  assert.match(pkg.scripts["test:studio"], /test-v2-experience\.mjs/);
});

test("V2-3: SR Studio daylight tokens: #F6F4EF canvas, #FFFFFF cards, no dark theme", () => {
  assert.match(css, /--v2-bg:#f6f4ef/i);
  assert.match(css, /--v2-card:#fff;/i);
  assert.match(css, /\.v2-card\{[^}]*background:var\(--v2-card\)/);
  assert.match(css, /\.ws-page\.v2\{[^}]*background:var\(--v2-bg\)/);
  assert.match(css, /-apple-system/);
  assert.doesNotMatch(css, /prefers-color-scheme:\s*dark/);
});

test("V2-4: every rule is scoped to .v2 so the classic pages are untouched", () => {
  const stripped = css.replace(/\/\*[\s\S]*?\*\//g, "");
  // Selectors are the text before each "{" that is not an at-rule or keyframe step.
  const selectors = [...stripped.matchAll(/(?:^|[}{])\s*([^{}@]+)\{/g)].map((m) => m[1].trim()).filter((s) => s && !/^(from|to|\d+%)$/.test(s));
  assert.ok(selectors.length > 80);
  for (const sel of selectors) {
    for (const part of sel.split(",")) {
      assert.match(part.trim(), /^(html\.v2-(on|lock)|\.ws-page\.v2|\.v2|\[dir="rtl"\] \.v2|\[dir="rtl"\] \.ws-page\.v2|\.ws-page\.v2\[dir="rtl"\])/, `unscoped selector: ${part.trim()}`);
    }
  }
});

test("V2-5: logical properties only (RTL mirrors for free)", () => {
  assert.doesNotMatch(css, /(?:margin|padding|border)-(?:left|right)\b/);
  assert.doesNotMatch(css, /(?:^|[{;,\s])(?:left|right):/m);
  assert.match(css, /\[dir="rtl"\] \.v2-flip\{transform:scaleX\(-1\)\}/);
  assert.match(css, /\[dir="rtl"\] \.v2-menu\[open\]\{animation-name:v2-slide-rtl\}/);
  assert.deepEqual(["ar", "fa", "ur"].map(localeDir), ["rtl", "rtl", "rtl"]);
  assert.match(exp, /dir=\{localeDir\(locale\)\} lang=\{locale\}/);
});

test("V2-6: swipe deck: snap scrolling, keyboard, dots, arrows only on desktop, direction-agnostic", () => {
  assert.match(css, /\.v2-deck\{[^}]*overflow-x:auto;scroll-snap-type:x mandatory/);
  assert.match(css, /\.v2-slide\{[^}]*scroll-snap-align:center;scroll-snap-stop:always/);
  assert.match(deck, /deck\.addEventListener\("scroll", onScroll, \{ passive: true \}\)/);
  assert.match(deck, /deck\.removeEventListener\("scroll", onScroll\)/);
  assert.match(deck, /getBoundingClientRect/);
  assert.doesNotMatch(deck, /scrollLeft\s*[<>]/, "never branches on a signed scrollLeft");
  assert.match(deck, /direction === "rtl"/);
  assert.match(deck, /prefers-reduced-motion: reduce/);
  assert.match(exp, /tabIndex=\{0\} aria-label=\{copy\.deck\} onKeyDown=\{onKeyDown\}/);
  assert.match(exp, /aria-current=\{i === active \? "true" : undefined\}/);
  assert.match(css, /\.v2-nav\{display:none\}/);
  assert.match(css, /@media\(min-width:1024px\)\{[\s\S]*\.v2-nav\{display:grid/);
  // One card per template, in the existing feed order.
  assert.match(assemble, /FEED_ORDER\.map\(\(slug\) =>/);
  assert.equal(FEED_ORDER.length, 6);
  assert.equal(stepIndex(0, -1, 6), 0);
  assert.equal(stepIndex(5, 1, 6), 5);
  assert.equal(stepIndex(2, 1, 6), 3);
  assert.equal(stepIndex(0, 1, 0), 0);
});

test("V2-7: each card opens its sample directly and its calculator in a panel; a side card slides to the centre first", () => {
  assert.match(exp, /<button type="button" className="v2-btn" onClick=\{\(\) => openDetail\(i\)\} aria-haspopup="dialog" data-open-tool="">/);
  assert.match(exp, /<a className="v2-btn v2-btn-primary" href=\{withCompany\(c\.sampleHref, name\)\} data-view-sample="">/);
  assert.match(exp, /if \(i === active\) return;/);
  assert.match(exp, /<DemoTool slug=\{card\.slug as TemplateSlug\} ext=\{ext\} title=\{card\.toolTitle\} products=\{card\.products\} \/>/);
  assert.match(exp, /<V2Sheet open=\{detailOpen\}[^>]*lazy>/, "the calculator mounts only while the sheet is open");
  // Prev/next inside the sheet keeps the deck behind it in step.
  assert.match(exp, /function stepDetail\(delta: number\)/);
  assert.match(exp, /goTo\(next, false\)/);
  // The full demo keeps the typed company name.
  assert.match(exp, /<a href=\{withCompany\(card\.sampleHref, name\)\} className="v2-btn v2-btn-primary" data-open-sample="">/, "the full sample is a v2 sub-route that carries the company name");
  assert.match(exp, /onAsk=\{\(\) => openEnquiry\(card\.slug, true\)\}/, "the quote button opens the quote request, preselected");
  assert.equal(withCompany("/studio/en/demo/trading", "Acme & Co"), "/studio/en/demo/trading?company=Acme%20%26%20Co");
  assert.equal(withCompany("/x#tool", "A"), "/x?company=A#tool");
  assert.equal(withCompany("/x", ""), "/x");
  assert.doesNotMatch(exp, /v2-stage-company/);
  assert.match(readFileSync(new URL("../../src/components/studio/v2/V2Enquiry.tsx", import.meta.url), "utf8"), /maxLength=\{COMPANY_MAX\}/);
  assert.equal(COMPANY_MAX, 60);
});

test("V2-8: sheets are native modal dialogs, full screen on phones", () => {
  assert.match(sheet, /<dialog/);
  assert.match(sheet, /showModal\(\)/);
  assert.match(sheet, /aria-labelledby=\{labelledBy\}/);
  assert.match(sheet, /if \(openRef\.current\) onClose\(\)/);
  assert.match(sheet, /e\.target === e\.currentTarget/);
  assert.match(sheet, /querySelector<HTMLElement>\("\[data-v2-focus\]"\)\?\.focus\(\{ preventScroll: true \}\)/, "initial focus on the content, no ring on the close button");
  assert.equal((exp.match(/data-v2-focus=""/g) ?? []).length, 5, "detail, Smart site, pricing, enquiry and info sheets mark their scroll area");
  assert.match(css, /\.v2-sh-body:focus\{outline:none\}/);
  assert.match(css, /\.v2-detail\{width:100%;max-width:560px;height:fit-content;max-height:92vh;max-height:92dvh;margin:auto auto 0/, "as tall as the calculator, no blank half screen");
  assert.doesNotMatch(exp.slice(exp.indexOf("<V2Sheet open={detailOpen}"), exp.indexOf("<V2Sheet open={aiOpen}")), /<img/, "no cropped screenshot inside the calculator panel");
  assert.match(css, /\.v2-sh-foot\{[^}]*env\(safe-area-inset-bottom\)/);
  assert.match(css, /html\.v2-lock\{overflow:hidden\}/);
  assert.doesNotMatch(css, /:has\(/, "no :has() dependency");
  assert.match(css, /\.v2-sh-body\{[^}]*overflow-y:auto;overscroll-behavior:contain/);
  assert.match(css, /\.v2-menu\{[^}]*margin:auto auto 0/, "menu is a bottom sheet on phones");
  assert.match(css, /@media\(min-width:1024px\)\{[\s\S]*\.v2-menu\{[^}]*margin-inline-start:auto/, "and a side panel on desktop");
});

test("V2-9: phone bottom bar sits in the thumb zone with real touch targets", () => {
  assert.match(exp, /<nav className="v2-bar" aria-label=\{copy\.barLabel\}>/);
  const bar = exp.slice(exp.indexOf('<nav className="v2-bar"'), exp.indexOf("</nav>", exp.indexOf('<nav className="v2-bar"')));
  const order = ['href="/"', "openAi", 'show({ kind: "pricing" })', "<LocaleSwitcher", "openEnquiry()"].map((k) => bar.indexOf(k));
  assert.ok(order.every((n) => n > 0) && [...order].sort((a, b) => a - b).join() === order.join(), "SR Insight, Smart site, Pricing, Language, Enquire (primary last)");
  assert.equal((bar.match(/<li/g) ?? []).length, 5, "five thumb-zone tiles");
  assert.doesNotMatch(bar, /openDetail|copy\.open/, "no Open button: the card itself opens the template");
  const primary = bar.slice(bar.indexOf("v2-bar-primary"));
  assert.match(primary, /openEnquiry\(\)/, "the primary tile is the enquiry");
  assert.match(css, /\.v2-bar\{position:fixed;inset-inline:0;bottom:0/);
  assert.match(css, /\.v2-bar\{[^}]*env\(safe-area-inset-bottom\)/);
  assert.match(css, /\.v2-bar button,\.v2-bar a,\.v2-bar \.st-lang-btn\{[^}]*min-height:52px/);
  assert.match(css, /@media\(min-width:1024px\)\{[\s\S]*\.v2-bar\{display:none\}/);
  assert.match(css, /\.v2-top-actions\{display:none;/);
  // Content clears the floating bar.
  assert.match(css, /\.v2-main\{[^}]*padding:[^;}]*calc\(96px \+ env\(safe-area-inset-bottom\)\)/);
});

test("V2-10: attention layering: the stage shows no terms; the notes live in pricing, AI Smart Support and the video in Smart site", () => {
  const main = exp.slice(exp.indexOf("<main"), exp.indexOf("</main>"));
  for (const key of ["copy.scope.included", "copy.scope.request", "copy.scope.pay", "copy.ai.updates", "copy.ai.assistant", "copy.ai.end", "copy.video.body"]) {
    assert.ok(!main.includes(key), `${key} is not printed on the stage`);
    assert.ok(!exp.includes(key), `${key} is not in the detail sheet either`);
  }
  for (const key of ["copy.ai.updates", "copy.ai.assistant", "copy.ai.end", "copy.ai.tag", "copy.video.body", "copy.video.soon"]) {
    assert.ok(ai.includes(key), `${key} is in the Smart site view`);
  }
  for (const key of ["dict.t1", "dict.t4", "dict.termsT", "dict.fine"]) {
    assert.ok(pricing.includes(key), `${key} is in the pricing view`);
    assert.ok(!ai.includes(key), `${key} is not repeated in Smart site`);
  }
  // The stage is the deck, one line and the small print: no row of shortcut chips, no AI shortcut.
  assert.doesNotMatch(main, /v2-chips|openAi/, "no shortcut chips under the deck");
  assert.doesNotMatch(css, /\.v2-chips/, "and no dead chip styles");
  // There is no menu any more.
  assert.doesNotMatch(exp, /<Menu\b|copy\.menu|openMenu|V2MenuBody|kind: "menu"/);
  assert.equal(existsSync(new URL("src/components/studio/v2/V2MenuBody.tsx", root)), false);
  assert.doesNotMatch(css, /\.v2-menu-body|\.v2-links/);
});

test("V2-11: AI Smart Support is a customer-facing 'coming soon'; the video is a same-origin file or a quiet placeholder", () => {
  assert.match(assemble, /ai: \{ updates: \{ title: g\.smUpT, body: g\.smUpB \}, assistant: \{ title: g\.smAiT, body: g\.smAiB \}, tag: g\.gAiTag, end: g\.aiEnd, cta: t\.dEnquire \}/);
  assert.match(assemble, /video: \{ title: g\.vTitle, body: g\.vBody, soon: g\.vSoon \}/);
  assert.match(assemble, /aiNav: g\.aiNav/);
  assert.match(ai, /copy\.ai\.tag/);
  assert.match(ai, /v2-video-slot/);
  assert.match(ai, /<video className="v2-video" controls preload="none" playsInline poster=\{video\.poster\}/);
  assert.match(ai, /video \? \(/, "the placeholder (and its 'coming soon' line) is only rendered while no video file is set");
  assert.doesNotMatch(ai + exp + assemble, /https?:\/\//, "no external URLs");
  const en = getGrowth("en");
  assert.equal(en.gAiTag, "Coming soon");
  assert.match(en.aiEnd, /Not open yet/);
  assert.equal(en.aiNav, "Smart site");
  assert.equal(getGrowth("zh").aiNav, "智能官网");
  if (DEMO_VIDEO) {
    assert.match(DEMO_VIDEO.src, /^\/studio-video\/[\w-]+\.mp4$/);
    assert.equal(DEMO_VIDEO.type, "video/mp4");
  }
  // The retired codenames are spelled in pieces so the codename scan of R16 stays clean.
  const internal = new RegExp([["SR", "chat"].join(""), ["Ser", "muna"].join(""), "节点", "\\bSOW\\b", "demo stage", "planned", "built", "agreed in writing", "once built", "v2 preview"].join("|"), "i");
  for (const code of LOCALE_CODES) {
    const g = getGrowth(code);
    for (const k of ["gAiTag", "gC2b", "vSoon", "vTitle", "aiNav", "smUpT", "smUpB", "smAiT", "smAiB", "aiEnd", "bP1", "bP2", "bP3", "bP4", "gS1", "gR1", "termsT", "swOpen", "swClose"]) {
      assert.ok(typeof g[k] === "string" && g[k].length >= 2, `${code}.${k}`);
    }
    for (const k of ["gAiTag", "gC2b", "gS2", "vSoon", "vBody", "smUpT", "smUpB", "smAiT", "smAiB", "aiEnd", "v2Back"]) assert.doesNotMatch(g[k], internal, `${code}.${k} has no internal wording`);
  }
});

test("V2-12: the payment and scope notes reach the pricing view as one collapsed fold, in the cart dictionary", () => {
  const en = getCart("en");
  assert.match(en.t1, /paid at cost/);
  assert.match(en.t2, /not included/);
  assert.match(en.t3, /written quote/);
  assert.match(en.t3, /balance before launch/);
  assert.match(en.t4, /quoted separately/);
  assert.match(assemble, /cart: getCart\(locale\)/);
  assert.doesNotMatch(assemble, /scope: \{/, "the old three-tier scope block is gone");
});

test("V2-13: no hard-coded visible English: every label comes from the 13 locale dictionaries", () => {
  for (const [name, src] of [["V2Experience", exp], ["V2AiBody", ai]]) {
    const literals = [...src.matchAll(/>\s*([A-Za-z][A-Za-z .,'&-]*[A-Za-z])\s*</g)].map((m) => m[1]).filter((t) => !["S.", "SR", "Studio", "SourceRating Studio"].includes(t)); // the brand name is not copy
    assert.deepEqual(literals, [], `${name} has literal text between tags`);
    assert.doesNotMatch(src.replace('aria-label="SourceRating Studio"', ""), /(?:placeholder|aria-label|title)="[A-Za-z]/, `${name} has a literal attribute label`);
  }
  for (const code of LOCALE_CODES) {
    const t = getDict(code);
    const ext = getExt(code);
    for (const k of ["dEnquire", "langSearch", "langSelect", "navPricing", "navBrief", "navPrivacy", "creditsLink", "navTemplates"]) {
      assert.ok(typeof t[k] === "string" && t[k].length >= 2, `${code}.${k}`);
    }
    for (const k of ["feedTitle", "companyLabel", "companyPh", "aSections", "cardEn", "sLight", "sApp"]) {
      assert.ok(typeof ext[k] === "string" && ext[k].length >= 2, `${code}.${k}`);
    }
    for (const k of ["tEt", "tIe", "tTr", "tCs", "tPc", "tPs"]) assert.ok(ext[k].length >= 2, `${code}.${k}`);
  }
});

test("V2-14: hash links open the right view and closing clears only our own hashes", () => {
  const slugs = FEED_ORDER;
  assert.deepEqual(parseV2Hash("#ai", slugs), { kind: "ai" });
  assert.deepEqual(parseV2Hash("#menu", slugs), { kind: "ai" }, "the former menu link lands on Smart site");
  assert.deepEqual(parseV2Hash("#scope", slugs), { kind: "pricing" }, "the older scope link lands on pricing, where the terms live");
  assert.deepEqual(parseV2Hash("#ai-support", slugs), { kind: "ai" });
  assert.deepEqual(parseV2Hash("#video", slugs), { kind: "ai" });
  assert.deepEqual(parseV2Hash("#try-trading", slugs), { kind: "detail", slug: "trading" });
  assert.equal(parseV2Hash("#try-unknown", slugs), null);
  assert.deepEqual(parseV2Hash("#pricing", slugs), { kind: "pricing" });
  assert.deepEqual(parseV2Hash("#enquire", slugs), { kind: "enquiry", slug: null });
  assert.deepEqual(parseV2Hash("#enquire-trading", slugs), { kind: "enquiry", slug: "trading" });
  assert.deepEqual(parseV2Hash("#privacy", slugs), { kind: "info", page: "privacy" });
  assert.deepEqual(parseV2Hash("#enquire-unknown", slugs), { kind: "enquiry", slug: null }, "an unknown template still opens the generic enquiry");
  assert.equal(parseV2Hash("#nonsense", slugs), null);
  assert.equal(parseV2Hash("", slugs), null);
  assert.equal(hashFor({ kind: "detail", slug: "trading" }), "#try-trading");
  assert.equal(hashFor({ kind: "ai" }), "#ai");
  assert.equal(hashFor(null), "");
  assert.equal(isV2Hash("#scope", slugs), true);
  assert.equal(isV2Hash("#elsewhere", slugs), false);
  assert.match(exp, /hashchange/);
  assert.match(exp, /replaceState/);
  assert.match(exp, /window\.location\.hash !== hashFor\(target\)\) writeHistory\(target, "replace"\)/, "an older hash is rewritten to the canonical one");
});

test("V2-15: motion is smooth but optional", () => {
  assert.match(css, /--v2-ease:cubic-bezier\(/);
  assert.match(css, /\.v2-card\{[^}]*transition:transform \.5s var\(--v2-ease\)/);
  assert.match(css, /@keyframes v2-rise/);
  assert.match(css, /@media\(prefers-reduced-motion:reduce\)\{\s*\.v2 \*,\.v2-sheet,\.v2-sheet::backdrop\{animation:none!important;transition:none!important\}/);
  assert.match(css, /\.v2 :focus-visible\{outline:2px solid var\(--v2-blue\)/);
});

test("V2-16: the existing calculators are reused (not forked) and keep their LTR-isolated numbers", () => {
  const tool = read("src/components/studio/DemoTool.tsx");
  assert.match(tool, /export function DemoTool\(/);
  assert.match(tool, /<bdi dir="ltr" className="dt-ltr">/);
  assert.match(css, /--dt-accent:#1d5fd6/);
  assert.match(css, /\.v2 \.dt\{/);
});

test("V2-17: no Menu: Smart site, Pricing, language and Enquire on every tier; small print is a quiet row under the stage", () => {
  const header = exp.slice(exp.indexOf('<header className="v2-top">'), exp.indexOf("</header>"));
  const bar = exp.slice(exp.indexOf('<nav className="v2-bar"'), exp.indexOf("</nav>", exp.indexOf('<nav className="v2-bar"')));
  for (const [name, part] of [["top bar", header], ["phone bar", bar]]) {
    assert.match(part, /show\(\{ kind: "pricing" \}\)/, `${name} opens pricing`);
    assert.match(part, /copy\.from(Nav|Bar)/, `${name} labels it with the starting price`);
    assert.match(part, /onClick=\{openAi\}/, `${name} opens Smart site`);
    assert.match(part, /copy\.aiNav/, `${name} labels it from the dictionary`);
    assert.match(part, /<LocaleSwitcher/, `${name} has the language switcher`);
  }
  const at = (k) => header.indexOf(k);
  assert.ok(at("openAi") < at('kind: "pricing"') && at('kind: "pricing"') < at("<LocaleSwitcher") && at("<LocaleSwitcher") < at("openEnquiry()"), "top bar: Smart site, Pricing, Language, Enquire (primary last)");
  // The small print: Privacy and Photo credits as grey text links under the lead, opening the v2 views.
  const main = exp.slice(exp.indexOf("<main"), exp.indexOf("</main>"));
  assert.ok(main.indexOf("v2-lead") < main.indexOf('className="v2-legal"'), "under the hint line");
  assert.match(main, /copy\.legal\.map/);
  assert.match(assemble, /legal: \[\s*\{ label: t\.navPrivacy, target: \{ kind: "info", page: "privacy" \} \},\s*\{ label: t\.creditsLink, target: \{ kind: "info", page: "credits" \} \},?\s*\]/);
  assert.match(css, /\.v2-legal button\{[^}]*color:var\(--v2-mute\)[^}]*font-size:13px/);
});

test("V2-18: free preview and the priced quote are two entries; a sample leads back to its card", () => {
  const slugs = FEED_ORDER;
  assert.deepEqual(parseV2Hash("#enquire-trading", slugs), { kind: "enquiry", slug: "trading" });
  assert.deepEqual(parseV2Hash("#quote-trading", slugs), { kind: "enquiry", slug: "trading", quote: true });
  assert.deepEqual(parseV2Hash("#quote", slugs), { kind: "enquiry", slug: null, quote: true });
  assert.equal(hashFor({ kind: "enquiry", slug: "trading", quote: true }), "#quote-trading");
  assert.equal(cardFromHash("#card-trading", slugs), "trading");
  assert.equal(cardFromHash("#card-nope", slugs), null);
  assert.equal(parseV2Hash("#card-trading", slugs), null, "a card link opens no sheet");
  const free = new URL(enquiryMailto({ email: "a@b.test", industryEn: "Trading", company: "Acme", contact: " +66 1\r\nBcc: x ", locale: "en" }).replace("mailto:", "mailto://"));
  assert.doesNotMatch(free.searchParams.get("subject") + free.searchParams.get("body"), /USD|Estimate/, "the free preview names no price");
  assert.match(free.searchParams.get("body"), /^Contact: \+66 1 Bcc: x$/m, "the contact stays on its own single line");
  assert.match(free.searchParams.get("body"), /Page language used: English \(local language to be confirmed\)/);
  assert.doesNotMatch(free.searchParams.get("body"), /\(local language\): English/);
});

test("V2-19: the new words exist in all 13 languages and the sample shows no written-in date", () => {
  const keys = Object.keys(getV2Words("en"));
  for (const code of LOCALE_CODES) {
    const words = getV2Words(code);
    assert.deepEqual(Object.keys(words), keys, code);
    for (const k of keys) assert.ok(words[k].trim().length >= 2, `${code}.${k}`);
    if (code !== "en") assert.notEqual(words.viewSample, getV2Words("en").viewSample, `${code} is translated`);
    assert.match(words.fromNav, /\{price\}/, code);
    assert.match(words.fromBar, /\{price\}/, code);
    assert.match(words.privLookup, /Cloudflare/, `${code}: says where the search goes`);
  }
  assert.equal(withPrice("From {price}", "$890"), "From \u2066$890\u2069");
  assert.match(read("src/components/studio/SiteUpdates.tsx"), /section\.config\.mode === "remote" && <time/);
  assert.match(read("src/components/studio/v2/V2Domain.tsx"), /data-domain-sent=""/);
});

test("WhatsApp sits beside email, and the privacy view discloses it and names the operator in every locale", async () => {
  const { STUDIO_WHATSAPP, whatsappHref } = await import("../../src/lib/studio/contact-channels.ts");
  assert.equal(whatsappHref(STUDIO_WHATSAPP), "https://wa.me/66902921749");
  const { siteConfig } = await import("../../src/data/site-config.ts");
  assert.match(siteConfig.operatorNotice, /AnThai Ventures LLC/);
  for (const code of LOCALE_CODES) {
    assert.match(getV2Words(code).privWa, /WhatsApp/, `${code} discloses WhatsApp`);
    assert.match(getDict(code).privCollect, /WhatsApp/, `${code} collection sentence names WhatsApp`);
  }
});

test("the promo video is served in byte ranges, which iPhone Safari needs", async () => {
  const { serveWithRanges } = await import("../../src/lib/studio/byte-range.ts");
  const asset = async () => new Response("0123456789", { headers: { "Content-Type": "video/mp4" } });
  const get = (range, method = "GET") => serveWithRanges(new Request("https://x.test/studio-video/a.mp4", { method, headers: range ? { Range: range } : {} }), asset);
  for (const [range, status, contentRange, text] of [
    ["bytes=0-1", 206, "bytes 0-1/10", "01"],
    ["bytes=7-", 206, "bytes 7-9/10", "789"],
    ["bytes=-3", 206, "bytes 7-9/10", "789"],
    ["bytes=8-99", 206, "bytes 8-9/10", "89"],
    [null, 200, null, "0123456789"],
    ["bytes=0-1,3-4", 200, null, "0123456789"],
    ["bytes=10-", 416, "bytes */10", ""],
  ]) {
    const res = await get(range);
    assert.equal(res.status, status, `${range}`);
    assert.equal(res.headers.get("Content-Range"), contentRange, `${range}`);
    assert.equal(await res.text(), text, `${range}`);
    assert.equal(res.headers.get("Accept-Ranges"), "bytes");
    assert.match(res.headers.get("X-Robots-Tag"), /noindex/);
  }
  assert.equal((await get(null, "POST")).status, 405);
});

test("V2-24: SR Studio and SR Insight link to each other without repeating the current channel", () => {
  const header = exp.slice(exp.indexOf('<header className="v2-top">'), exp.indexOf("</header>"));
  const channelNav = header.slice(header.indexOf('className="v2-switch"'), header.indexOf("</nav>", header.indexOf('className="v2-switch"')));
  assert.match(channelNav, /<a href="\/">\{INSIGHT\.channel\}<\/a>/);
  assert.doesNotMatch(channelNav, /aria-current="page"|\{STUDIO\}/);
  assert.match(exp, /const home = v2Path\(locale\);/);
  assert.match(css, /@media\(min-width:700px\)\{\s*\.v2-switch\{display:flex\}\s*\.v2-bar li\.v2-bar-insight\{display:none\}/);
  assert.doesNotMatch(css, /\.v2-switch a\[aria-current="page"\]/);
  const insightHeader = read("src/components/insight/InsightHeader.tsx");
  assert.match(insightHeader, /<a href="\/studio\/en\/v2">SR Studio<\/a>/);
  assert.doesNotMatch(insightHeader, /<Link href="\/" aria-current="page">SR Insight<\/Link>/);
  assert.match(read("src/components/insight/InsightBar.tsx"), /<a href="\/studio\/en\/v2">/);
  assert.match(read("src/components/studio/LocaleSwitcher.tsx"), /if \(!parts\.length\) return `\/studio\/\$\{target\}\/v2`;/);
});

test("V2-26: the production V2 entry is indexable with canonical; samples and previews stay noindex", () => {
  assert.match(page, /STUDIO_PREVIEW_BUILD/);
  assert.match(page, /robots: \{ index: !STUDIO_PREVIEW_BUILD, follow: !STUDIO_PREVIEW_BUILD \}/);
  assert.match(page, /const path = v2Path\(locale\)/);
  assert.match(page, /alternates: studioAlternates\(path, studioLanguageAlternates\(LOCALES, "\/v2"\)\)/);
  assert.match(page, /url: studioAbsoluteUrl\(path\)/);
  assert.match(read("src/app/sitemap.ts"), /`\$\{siteConfig\.url\}\/studio\/\$\{locale\.code\}\/v2`/);
  const sample = read("src/app/studio/[locale]/v2/sample/[...path]/page.tsx");
  assert.match(sample, /robots: \{ index: false, follow: false \}/);
  const seo = read("src/lib/studio/seo.ts");
  assert.match(seo, /STUDIO_STATIC_EXPORT === "true"/);
  assert.match(seo, /SITE_PRODUCTION_EXPORT !== "true"/);
});

test("V2-25: localized industrial headings keep real text in all 13 locales", () => {
  const block = exp.match(/const INDUSTRIAL_HEADINGS: Record<string, string> = \{([\s\S]*?)\n\};/);
  assert.ok(block, "INDUSTRIAL_HEADINGS object exists");
  const entries = Object.fromEntries([...block[1].matchAll(/^\s*(\w+):\s*"([^"]+)",?$/gm)].map((m) => [m[1], m[2]]));
  assert.deepEqual(Object.keys(entries).sort(), [...LOCALE_CODES].sort());
  for (const code of LOCALE_CODES) {
    assert.ok(entries[code].trim().length >= 2, `${code} heading is populated`);
    assert.doesNotMatch(entries[code], /\?|\uFFFD/, `${code} heading has no corrupted characters`);
    if (code !== "en") assert.notEqual(entries[code], entries.en, `${code} heading is localized`);
  }
  assert.match(exp, /<h1 className="v2-h1">\{INDUSTRIAL_HEADINGS\[locale\] \|\| INDUSTRIAL_HEADINGS\.en\}<\/h1>/);
});
