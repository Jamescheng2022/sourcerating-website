// Regression tests for round 26:
//  1. the $890 website includes local language + English, with Chinese free at launch (2-3 languages);
//     the add-on is "more languages", priced $120 / $150, in all 13 languages and in the English mail,
//  2. the v2 full sample keeps the template's own four-item menu (Home / Products / Services / Contact);
//     Studio and Enquire live in one slim floating pill in the top-end corner (top-left in Arabic),
//     level with the DEMO strip (R28 moved it from the bottom corner, which now holds the AI button),
//     and both links keep the template and the company name.
// Source-level checks plus the pure helpers; the live visual check is in the release run.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { LOCALE_CODES } from "../../src/lib/studio/i18n.ts";
import { getCart } from "../../src/lib/studio/cart-i18n.ts";
import { EMPTY_CART, PRICES, computeCart, enquiryMailto } from "../../src/lib/studio/cart.ts";
import { withCompany } from "../../src/lib/studio/company.ts";
import { hashFor, v2Path, v2ReturnHref } from "../../src/lib/studio/v2.ts";

const root = new URL("../../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8").replace(/\r\n/g, "\n");
const demo = read("src/components/studio/DemoSite.tsx");
const dock = read("src/components/studio/v2/V2SampleEnquire.tsx");
const css = read("src/app/studio/studio.css");
const pricing = read("src/components/studio/v2/V2Pricing.tsx");
const enquiry = read("src/components/studio/v2/V2Enquiry.tsx");
const cart = (patch = {}) => ({ ...EMPTY_CART, domain: { ...EMPTY_CART.domain }, ...patch });
const bodyOf = (href) => new URL(href.replace("mailto:", "mailto://")).searchParams.get("body");

// ---- 1. Languages ---------------------------------------------------------------------

test("R26-1: every language names local language + English + free Chinese, 2-3 languages in total", () => {
  assert.equal(getCart("en").inc1, "Local language + English, plus Chinese free at launch (2–3 languages)");
  assert.equal(getCart("zh").inc1, "默认本地语言 + 英语，首发期另附送中文（共 2–3 种语言）");
  const seen = new Set();
  for (const code of LOCALE_CODES) {
    const { inc1 } = getCart(code);
    assert.match(inc1, /[2۲]/, `${code}: says 2`);
    assert.match(inc1, /[3۳]/, `${code}: says 3`);
    assert.match(inc1, /\+/, `${code}: local language + English`);
    assert.ok(inc1.length >= 30, `${code}: also says Chinese is free`);
    assert.doesNotMatch(inc1, /\bRTL\b|v2|internal/i, `${code}: no internal wording`);
    seen.add(inc1);
  }
  assert.equal(seen.size, 13, "each language has its own wording");
});

test("R26-2: the add-on is 'more languages', no longer 'from the 3rd'; prices unchanged", () => {
  assert.equal(getCart("en").langName, "Add more languages (beyond those included)");
  assert.equal(getCart("zh").langName, "增加更多语言（超出已含语言）");
  const seen = new Set();
  for (const code of LOCALE_CODES) {
    const { langName, langCommon, langRtl } = getCart(code);
    assert.doesNotMatch(langName, /[3۳]|ثالثة|سوم|тий|3-й|ภาษาที่|3\.º|\b3e\b|ke-3|thứ|3\.er|تیسری|第/u, `${code}: no ordinal`);
    assert.doesNotMatch(langName + langCommon + langRtl, /\bRTL\b/, `${code}: no RTL abbreviation`);
    seen.add(langName);
  }
  assert.equal(seen.size, 13);
  // English is included for everyone, so no extra list suggests it.
  for (const code of ["es", "zh", "ru", "fr"]) assert.doesNotMatch(getCart(code).langCommon, /inglés|英语|английск|anglais/i, `${code}: English is not an extra`);
  assert.equal(PRICES.base, 890);
  assert.equal(PRICES.langCommon, 120);
  assert.equal(PRICES.langRtl, 150);
  assert.equal(computeCart(cart({ langCommon: 2, langRtl: 1 })).oneTime, 890 + 240 + 150);
  assert.match(pricing, /dict\.langName/);
});

test("R26-3: the English mail says what is included and names the page language", () => {
  const href = enquiryMailto({ email: "studio@example.test", industryEn: "Trading", company: "anthai", cart: cart({ langCommon: 1, langRtl: 1 }), locale: "th" });
  const body = bodyOf(href);
  assert.ok(body.includes("Page language used (local language): Thai"));
  assert.ok(body.includes("- Base website (local language + English + free Chinese at launch, 2-3 languages, up to 5 pages): USD 890"));
  assert.ok(body.includes("- Extra common languages (beyond those included): USD 120"));
  assert.ok(body.includes("- Extra Arabic / right-to-left languages (beyond those included): USD 150"));
  assert.ok(body.includes("One-time estimate: USD 1,160"));
  assert.doesNotMatch(body, /3rd/);
  assert.doesNotMatch(bodyOf(enquiryMailto({ email: "s@example.test", industryEn: "Trading", company: "", cart: cart() })), /Page language/, "no language line when the page language is unknown");
  assert.match(enquiry, /locale,\s*styleEn:/, "the enquiry view passes the page language to the mail");
});

// ---- 2. Sample page: clean four-item menu + floating dock ------------------------------

test("R26-4: the v2 sample's phone bar keeps only Home / Products / Services / Contact", () => {
  const bar = demo.slice(demo.indexOf("const barItems"), demo.indexOf("// Specifications and standards:"));
  for (const key of ['key: ""', 'key: "products"', 'key: "services"', 'key: "contact"']) assert.ok(bar.includes(key), key);
  assert.doesNotMatch(bar, /key: "enquire"|V2SampleEnquire|dict\.dEnquire/, "no Enquire in the template menu");
  // Studio only stays in the bar of the classic demo (not v2).
  assert.match(bar, /\.\.\.\(v2\s*\?\s*\[\]\s*:\s*\[\{\s*key: "exit"/);
});

test("R26-5: the top strip stays quiet: DEMO + note, no exit or Enquire links in the v2 sample", () => {
  const strip = demo.slice(demo.indexOf('<div className="dc-exit">'), demo.indexOf("{mode === \"glass\" ? ("));
  assert.match(strip, /dc-badge">\{dict\.demoWord\}</, "the sample badge is in the page language");
  assert.match(strip, /dict\.dDemoNote/);
  assert.match(strip, /\{!v2 && \(/, "the exit link is for the classic demo only");
  assert.doesNotMatch(strip, /V2SampleEnquire|dc-exit-enquire/);
  assert.doesNotMatch(css, /dc-exit-enquire/, "the old strip button style is gone");
});

test("R26-6: one dock holds the Studio return and the blue Enquire, both keeping template and company", () => {
  assert.match(demo, /<V2SampleDock[\s\S]*?locale=\{locale\}[\s\S]*?slug=\{tpl\.slug\}[\s\S]*?enquireHref=\{enquireHref\}[\s\S]*?enquireLabel=\{dict\.dEnquire\}/);
  assert.match(demo, /\{v2 && \(\s*<V2SampleDock/, "only on the v2 sample");
  assert.match(demo, /has-ab\$\{v2 \? " has-dock" : ""\}/);
  assert.match(dock, /export function V2SampleDock\(/);
  assert.match(dock, /withCompany\(v2ReturnHref\(locale, slug, SLUGS\), company\)/, "back to the deck: template + company");
  assert.match(dock, /withCompany\(enquireHref, company\)/, "Enquire: #enquire-slug + company");
  assert.match(dock, /className="v2-dock-back"/);
  assert.match(dock, /className="v2-dock-enquire"/);
  assert.match(dock, /dir=\{localeDir\(locale\)\}/);
  assert.match(dock, /readCompany/, "the company comes from ?company= or the session");
  assert.equal(withCompany(v2ReturnHref("en", "trading", ["trading"]), "anthai"), "/studio/en/v2?company=anthai#card-trading");
  assert.equal(withCompany(v2Path("en") + hashFor({ kind: "enquiry", slug: "trading" }), "anthai"), "/studio/en/v2?company=anthai#enquire-trading");
  assert.equal(demo.match(/enquire-|kind: "enquiry"/g)?.length, 1, "one source for the enquiry link");
});

test("R26-7: dock CSS: slim top-end pill, mirrored in RTL, level with the DEMO strip, never over the footer", () => {
  const at = css.indexOf(".v2-dock{");
  assert.ok(at >= 0);
  const base = css.slice(at, css.indexOf("}", at));
  assert.match(base, /position:fixed/);
  assert.match(base, /inset-inline-end:10px/, "top-end: right in LTR, left in RTL");
  assert.match(base, /top:calc\(env\(safe-area-inset-top\) \+ 4px\)/);
  assert.doesNotMatch(base, /bottom:/, "no longer a bottom-corner dock");
  assert.match(base, /height:34px/, "slim: about 32-34px");
  assert.match(base, /border-radius:99px/);
  assert.match(base, /backdrop-filter/);
  assert.doesNotMatch(css.slice(at, css.indexOf(".has-dock>footer", at)), /\bright:|\bleft:/, "logical properties only, so RTL mirrors");
  assert.match(css, /\.v2-dock\[data-tone="light"\]\{[^}]*rgba\(24,32,42/, "graphite frosted pill on light templates");
  assert.match(css, /\.v2-dock\[data-tone="dark"\]\{[^}]*rgba\(246,244,239/, "daylight frosted pill on dark templates");
  assert.match(css, /\.v2-dock a\.v2-dock-enquire\{background:#1d5fd6/, "Enquire is the brand cobalt");
  assert.match(css, /\.v2-dock a::before\{[^}]*inset:-6px/, "the hit area is larger than the slim pill");
  assert.match(css, /\.ws-page\{--demo-nav-h:66px\}/);
  assert.match(css, /\.mx-glass\{--demo-nav-h:76px\}/, "the floating glass bar is taller");
  assert.match(css, /\.has-ab\.has-dock>footer\{padding-bottom:calc\(var\(--demo-nav-h\) \+ 84px/, "the AI button never hides footer text");
  assert.ok(css.indexOf(".v2-dock{") < css.indexOf(".ab{display:none}"), "dock rules sit before the phone-bar block");
  assert.match(base, /z-index:76/);
});

test("R26-8: the dock labels exist in all 13 languages", () => {
  const i18n = read("src/lib/studio/i18n.ts");
  assert.equal((i18n.match(/\bdEnquire:/g) ?? []).length, LOCALE_CODES.length + 1);
  const growth = read("src/lib/studio/growth-i18n.ts");
  assert.equal((growth.match(/\bv2Back:/g) ?? []).length, LOCALE_CODES.length + 1, "the accessible name of the return link");
});

test("R26-9: join the studio test script", () => {
  assert.match(read("package.json"), /test-r26-dock-and-languages\.mjs/);
});
