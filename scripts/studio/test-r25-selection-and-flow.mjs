// Regression tests for round 25 (phone screenshots of the v2 pricing view):
//  1. ticked boxes and chosen radios must look chosen (solid blue + white tick / ring + dot),
//  2. the starting price includes local language + English + free Chinese (2-3 languages); extras are "more languages",
//  3. the template preview offers only Close and Open; the full sample has an Enquire action that
//     leads back to #enquire for the same template and keeps the company name,
//  4. the company name shown in the preview picture no longer covers the picture's own captions.
// Source-level checks plus the pure helpers; the live visual check is in the release run.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { LOCALE_CODES } from "../../src/lib/studio/i18n.ts";
import { CART_LOCALES, getCart } from "../../src/lib/studio/cart-i18n.ts";
import { EMPTY_CART, INCLUDED_LANGS_MAX, INCLUDED_LANGS_MIN, PRICES, cartHasChoices, computeCart, enquiryMailto, formatUsd } from "../../src/lib/studio/cart.ts";
import { COMPANY_KEY, withCompany } from "../../src/lib/studio/company.ts";
import { hashFor, v2Path } from "../../src/lib/studio/v2.ts";

const root = new URL("../../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8").replace(/\r\n/g, "\n");
const css = read("src/app/studio/v2.css");
const exp = read("src/components/studio/v2/V2Experience.tsx");
const pricing = read("src/components/studio/v2/V2Pricing.tsx");
const domainUi = read("src/components/studio/v2/V2Domain.tsx");
const sampleEnq = read("src/components/studio/v2/V2SampleEnquire.tsx");
const demo = read("src/components/studio/DemoSite.tsx");
const cart = (patch = {}) => ({ ...EMPTY_CART, domain: { ...EMPTY_CART.domain }, ...patch });
const total = (patch) => computeCart(cart(patch)).oneTime;
const rule = (selector) => {
  const at = css.indexOf(selector + "{");
  assert.ok(at >= 0, `v2.css has a rule for ${selector}`);
  return css.slice(at, css.indexOf("}", at));
};

// ---- 1. Chosen state ---------------------------------------------------------------

test("R25-1: a ticked box is solid blue with a white tick, a chosen radio a blue ring with a solid dot", () => {
  // The cause of "nothing changes when I tap": the box was drawn transparent and no rule ever styled the checked input.
  assert.match(rule(".v2-ex-item input:checked+.v2-ex-box"), /background:var\(--v2-blue\)/);
  assert.match(rule(".v2-ex-item input:checked+.v2-ex-box svg"), /opacity:1/);
  assert.match(rule(".v2-ex-box svg"), /opacity:0/, "the tick stays hidden until the box is checked");
  assert.match(rule(".v2-ex-box"), /color:#fff/, "the tick is white");
  const ring = rule(".v2-ex-item input:checked+.v2-ex-radio");
  assert.match(ring, /inset 0 0 0 2px var\(--v2-blue\)/, "a blue ring");
  assert.match(rule(".v2-ex-radio::after"), /background:var\(--v2-blue\)/, "a solid blue dot");
  assert.match(rule(".v2-ex-item input:checked+.v2-ex-radio::after"), /scale\(1\)/);
  assert.match(rule(".v2-ex-radio svg"), /display:none/, "radios show a dot, never a tick");
  assert.match(css, /\.v2-ex-item input:checked\{background:rgba\(29,95,214,\.06\)\}/, "the chosen row takes a faint blue wash");
  assert.doesNotMatch(css, /:has\(/, "no :has() dependency");
  // Every tick box and radio in the views uses the one pair of classes (checkboxes, mailbox, web address).
  assert.match(pricing, /className="v2-ex-box" aria-hidden="true"/);
  assert.equal((pricing.match(/v2-ex-box v2-ex-radio/g) ?? []).length, 1);
  assert.equal((domainUi.match(/v2-ex-box v2-ex-radio/g) ?? []).length, 1);
  assert.match(pricing, /<input type="checkbox" checked=\{checked\}/);
  assert.match(pricing, /<input type="radio" name="v2-email" checked=\{cart\.email === choice\.key\}/);
});

test("R25-2: the language steppers are centred, uncrowded and at least 40px", () => {
  const btn = rule(".v2-qty .v2-ic");
  const size = Number(btn.match(/width:(\d+)px/)?.[1]);
  assert.ok(size >= 40, `button is ${size}px`);
  assert.equal(Number(btn.match(/height:(\d+)px/)?.[1]), size);
  assert.match(btn, /border-radius:12px/, "a soft square, not a squeezed circle");
  assert.match(rule(".v2-ic"), /display:grid;place-items:center/, "icon centred");
  assert.match(rule(".v2-qty-n"), /text-align:center/);
  assert.match(rule(".v2-qty-n"), /min-width:32px/);
});

// ---- 2. Two languages included -----------------------------------------------------

test("R25-3: $890 includes 2-3 languages; every added language is $120 / $150 each", () => {
  assert.equal(INCLUDED_LANGS_MIN, 2);
  assert.equal(INCLUDED_LANGS_MAX, 3);
  assert.equal(PRICES.base, 890);
  assert.equal(total({}), 890);
  assert.equal(total({ langCommon: 1 }), 1010, "890 + one added common language $120");
  assert.equal(total({ langRtl: 1 }), 1040, "an added Arabic / right-to-left language is $150");
  assert.equal(total({ brochure: true, video: true }), 1230, "890 + 190 + 250 - 100");
  assert.equal(total({ brochure: true, video: true, langCommon: 1 }), 1350);
  assert.equal(formatUsd(total({ pages: true })), "$1,140");
});

test("R25-4: all 13 languages say local language + English + free Chinese (2-3 languages) and offer 'more languages'", () => {
  const en = getCart("en");
  assert.equal(en.inc1, "Local language + English, plus Chinese free at launch (2–3 languages)");
  assert.equal(en.langName, "Add more languages (beyond those included)");
  assert.doesNotMatch(en.langCommon, /Chinese|English/, "Chinese and English are included, so they are not offered as extras");
  assert.match(getCart("zh").inc1, /默认本地语言 \+ 英语.*另附送中文.*2–3 种语言/);
  assert.equal(getCart("zh").langName, "增加更多语言（超出已含语言）");
  assert.equal(CART_LOCALES.length, 13);
  for (const code of LOCALE_CODES) {
    const d = getCart(code);
    assert.ok(/[2۲]/.test(d.inc1) && /[3۳]/.test(d.inc1), `${code}: inc1 states the 2-3 range`);
    assert.match(d.inc1, /\+/, `${code}: inc1 reads local language + English`);
    assert.ok(d.inc1.length > 30, `${code}: inc1 also says Chinese is free at launch`);
    assert.doesNotMatch(d.langName, /[3۳]|ثالثة|سوم|тий|3-й|ภาษาที่ 3|3\.º|\b3e\b|ke-3|thứ 3|3\.er|تیسری|第 3/u, `${code}: langName no longer starts "from the 3rd"`);
    assert.doesNotMatch(d.inc1, /\bRTL\b/);
    assert.doesNotMatch(d.langName + d.langCommon + d.langRtl, /\bRTL\b/, `${code}: no RTL abbreviation in the page copy`);
  }
});

test("R25-5: the enquiry mail states the included languages and the extras beyond them, in English", () => {
  const href = enquiryMailto({ email: "studio@example.test", industryEn: "Trading", company: "anthai", cart: cart({ langCommon: 1 }) });
  const body = new URL(href.replace("mailto:", "mailto://")).searchParams.get("body");
  assert.ok(body.includes("- Base website (local language + English + free Chinese at launch, 2-3 languages, up to 5 pages): USD 890"));
  assert.ok(body.includes("- Extra common languages (beyond those included): USD 120"));
  assert.ok(body.includes("One-time estimate: USD 1,010"));
});

// ---- 3. Open / Enquire flow ---------------------------------------------------------

test("R25-6: the calculator panel offers only Close and View sample; Enquire is not there", () => {
  const start = exp.indexOf("<V2Sheet open={detailOpen}");
  const end = exp.indexOf("<V2Sheet open={aiOpen}");
  const detail = exp.slice(start, end);
  const foot = detail.slice(detail.indexOf("<footer"), detail.indexOf("</footer>"));
  assert.match(foot, /onClick=\{closeSheet\}/);
  assert.match(foot, /copy\.close/);
  assert.match(foot, /copy\.viewSample/);
  assert.match(foot, /v2-btn v2-btn-primary/, "Open is the one blue action");
  assert.doesNotMatch(foot, /copy\.enquire|openEnquiry/, "no Enquire before the visitor has seen the full sample");
  assert.equal((foot.match(/<(a|button)\b/g) ?? []).length, 2, "Close and Open only");
  // The global Enquire entries stay in the top bar and the phone bar.
  assert.equal((exp.match(/onClick=\{\(\) => openEnquiry\(\)\}/g) ?? []).length, 2);
});

test("R25-7: the full sample has one Enquire action (the floating dock) for the same template", () => {
  assert.match(demo, /import \{ V2SampleDock \} from "\.\/v2\/V2SampleEnquire"/);
  assert.match(demo, /current: section === "contact", primary: !v2/);
  assert.equal((demo.match(/<V2SampleDock\b/g) ?? []).length, 1, "one dock, no second Enquire in the bar or the top strip");
  // The link goes to the v2 enquiry for this template.
  assert.match(demo, /const enquireHref = v2 \? v2Path\(locale\) \+ hashFor\(\{ kind: "enquiry", slug: tpl\.slug \}\)/);
  assert.equal(hashFor({ kind: "enquiry", slug: "trading" }), "#enquire-trading");
  assert.equal(v2Path("fr") + hashFor({ kind: "enquiry", slug: "trading" }), "/studio/fr/v2#enquire-trading");
  assert.equal((read("src/lib/studio/i18n.ts").match(/\bdEnquire:/g) ?? []).length, LOCALE_CODES.length + 1, "the short Enquire word exists in all 13 languages (plus its type)");
});

test("R25-8: the company name travels from the sample back to #enquire", () => {
  // The link repeats the company in ?company=, on top of the session value both pages share.
  assert.match(sampleEnq, /withCompany\(href, company\)/);
  assert.match(sampleEnq, /sessionStorage\.getItem\(COMPANY_KEY\)/);
  assert.equal(withCompany("/studio/en/v2#enquire-trading", "anthai"), "/studio/en/v2?company=anthai#enquire-trading");
  assert.equal(withCompany("/studio/en/v2#enquire-trading", ""), "/studio/en/v2#enquire-trading", "no name, plain link (the static page)");
  assert.equal(COMPANY_KEY, "sr-studio-company");
  // The v2 page reads ?company= first and the session second, and fills the Company name field from it.
  assert.match(exp, /new URLSearchParams\(window\.location\.search\)\.get\("company"\)/);
  assert.match(exp, /const company = typed \?\? stored;/);
  assert.match(exp, /<V2Enquiry[\s\S]*company=\{company\}[\s\S]*onCompany=\{updateCompany\}/);
  // Opening the sample from the preview carries the name too.
  assert.match(exp, /withCompany\(card\.sampleHref, name\)/);
});

test("R25-9: only the price view asks for a written quote; the free preview entry never shows a price", () => {
  assert.equal(cartHasChoices(cart()), false);
  assert.equal(cartHasChoices(cart({ pages: true })), true);
  assert.equal(cartHasChoices(cart({ langCommon: 1 })), true);
  assert.equal(cartHasChoices(cart({ email: "forward" })), true);
  assert.equal(cartHasChoices(cart({ care: true })), true);
  assert.equal(cartHasChoices(cart({ domain: { mode: "own", typed: "", picked: "" } })), true);
  assert.equal(cartHasChoices(cart({ domain: { mode: "later", typed: "ignored.com", picked: "" } })), false);
  assert.match(exp, /\{quoting \? cartCopy\.ask : copy\.enquiry\.title\}/);
  assert.match(read("src/components/studio/v2/V2Enquiry.tsx"), /\{manualIntake && quote && \(\s*<div className="v2-enq-cart">/, "the estimate is read back on the quote request only");
  assert.equal(getCart("en").ask, "Request written quote");
});

// ---- 4. Preview picture -----------------------------------------------------------

test("R25-10: the company name pill no longer sits on top of the picture's own captions", () => {
  assert.doesNotMatch(rule(".v2-pills"), /position:absolute/, "a row under the picture, not an overlay");
  assert.match(rule(".v2-pills"), /display:flex/);
});

// ---- 5. Domain lookup stays read-only and honest ------------------------------------

test("R25-11: no invented domain suggestions and no credentials in the page code", () => {
  const code = [pricing, domainUi, sampleEnq].join("\n");
  assert.doesNotMatch(code, /CF_ACCOUNT_ID|CF_REGISTRAR_READ_TOKEN|Math\.random/);
  assert.match(read("functions/api/domains/search.ts"), /configured: false/);
});
