// Regression tests for the v2 pricing view: tap-to-choose plans that travel into the
// enquiry, collapsed included / not included / terms, and no scope text repeated in
// the AI & Video view. Source-level checks plus the pure helpers; no browser.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { LOCALE_CODES, localeDir } from "../../src/lib/studio/i18n.ts";
import { getExt } from "../../src/lib/studio/ext-i18n.ts";
import { getGrowth } from "../../src/lib/studio/growth-i18n.ts";
import { FEED_ORDER } from "../../src/lib/studio/catalog.ts";
import { V2_PLANS, enquiryMailto, hashFor, isV2Plan, parseV2Hash, togglePlan } from "../../src/lib/studio/v2.ts";

const root = new URL("../../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8").replace(/\r\n/g, "\n");
const pricing = read("src/components/studio/v2/V2Pricing.tsx");
const enquiry = read("src/components/studio/v2/V2Enquiry.tsx");
const exp = read("src/components/studio/v2/V2Experience.tsx");
const ai = read("src/components/studio/v2/V2AiBody.tsx");
const assemble = read("src/components/studio/v2/StudioV2.tsx");
const css = read("src/app/studio/v2.css");

test("R22-1: every plan card is a pressable choice, not a static highlight", () => {
  assert.deepEqual([...V2_PLANS], ["launch", "export", "global", "maintenance"]);
  assert.match(pricing, /aria-pressed=\{selected\}/);
  assert.match(pricing, /onClick=\{\(\) => onPlan\(togglePlan\(plan, key\)\)\}/);
  assert.match(pricing, /data-sel=\{selected \? "" : undefined\}/);
  assert.doesNotMatch(pricing, /data-hi|i === 1/, "no fixed middle highlight");
  assert.match(pricing, /PACKAGE_KEYS\.map\(\(key\) => card\(/, "all three packages use the same card");
  assert.match(pricing, /card\("maintenance"/, "maintenance is its own, selectable card");
  assert.match(css, /\.v2-pr-card\[data-sel\]\{box-shadow:0 0 0 2px var\(--v2-blue\)\}/);
  assert.match(css, /\.v2-pr-card-m\{/, "maintenance reads differently from the packages");
  // One pick button per card, and no interactive element nested inside another.
  assert.doesNotMatch(pricing, /v2-pr-ask/, "the quote action is a single button below the choices, not one per card");
});

test("R22-2: choosing is a toggle and unknown values are not plans", () => {
  assert.equal(togglePlan(null, "export"), "export");
  assert.equal(togglePlan("export", "global"), "global");
  assert.equal(togglePlan("global", "global"), null);
  assert.equal(isV2Plan("maintenance"), true);
  assert.equal(isV2Plan("premium"), false);
  assert.equal(isV2Plan(undefined), false);
});

test("R22-3: one quote action carries the choices into the enquiry for the card in focus", () => {
  assert.match(pricing, /onClick=\{onAsk\}/);
  assert.equal((pricing.match(/\{ext\.pxAsk\}/g) ?? []).length, 1, "a single quote button");
  assert.doesNotMatch(pricing, /mailto:/, "pricing no longer jumps straight to a mail app without the template and company");
  assert.match(exp, /const \[plan, setPlan\] = useState<V2Plan \| null>\(null\)/);
  assert.match(exp, /const \[extras, setExtras\] = useState<V2Extra\[\]>\(\[\]\)/);
  assert.match(exp, /<V2Pricing [^>]*plan=\{plan\} onPlan=\{setPlan\} extras=\{extras\} onExtras=\{setExtras\} templateTitle=\{card\.title\} onAsk=\{\(\) => openEnquiry\(card\.slug\)\}/);
  assert.match(exp, /<V2Enquiry[\s\S]*?plan=\{plan\}\s*onPlan=\{setPlan\}[\s\S]*?extras=\{extras\}\s*onExtras=\{setExtras\}/);
  // The same state serves both views, so the choice survives closing and reopening them.
  assert.equal((exp.match(/useState<V2Plan/g) ?? []).length, 1);
  assert.equal((exp.match(/useState<V2Extra/g) ?? []).length, 1);
});

test("R22-4: the enquiry mail names template, company, plan, price and market, in English", () => {
  const href = enquiryMailto({
    email: "studio@example.test",
    industryEn: "Trading",
    company: " Acme Metals ",
    plan: { name: "Export", price: "from USD 1,490", market: "US" },
  });
  assert.ok(href.startsWith("mailto:studio@example.test?subject="));
  const url = new URL(href.replace("mailto:", "mailto://"));
  assert.equal(url.searchParams.get("subject"), "Studio preview request - Trading - Acme Metals - Plan Export");
  assert.equal(url.searchParams.get("body"), "Template: Trading\r\nCompany: Acme Metals\r\nPlan: Export (from USD 1,490, market US)");

  const bare = new URL(enquiryMailto({ email: "a@b.test", industryEn: "Trading", company: "", plan: null }).replace("mailto:", "mailto://"));
  assert.equal(bare.searchParams.get("subject"), "Studio preview request - Trading");
  assert.equal(bare.searchParams.get("body"), "Template: Trading");

  assert.match(enquiry, /enquiryMailto\(\{/);
  assert.match(enquiry, /plan === "maintenance" \? market\.maintenance : market\.prices\[plan\]/);
  assert.match(assemble, /planNames: V2Props\["planNames"\] = \{ launch: en\.pk1, export: en\.pk2, global: en\.pk3, maintenance: en\.pkM \}/);
});

test("R22-5: the enquiry shows the chosen plan and lets the visitor change it (email intake)", () => {
  assert.match(enquiry, /\{manualIntake && \(\s*<div className="v2-field" role="group" aria-label=\{planTitle\}>/);
  assert.match(enquiry, /V2_PLANS\.map\(\(key\) =>/);
  assert.match(enquiry, /aria-pressed=\{plan === key\}/);
  assert.match(enquiry, /onClick=\{\(\) => onPlan\(togglePlan\(plan, key\)\)\}/);
  assert.match(exp, /planTitle=\{copy\.pricing\.title\}/, "labelled from the existing dictionary, no new copy");
});

test("R22-6: included and terms are two collapsed folds, below the prices", () => {
  const cards = pricing.indexOf('className="v2-pr-list"');
  const note = pricing.indexOf("{ext.pxNote}");
  const inc = pricing.indexOf('data-terms="included"');
  const terms = pricing.indexOf('data-terms="terms"');
  assert.ok(cards > 0 && cards < note && note < inc && inc < terms, "prices, the written-quote note, then the two folds");
  assert.equal((pricing.match(/<details className="v2-acc"/g) ?? []).length, 2);
  assert.doesNotMatch(pricing, /data-terms="excluded"/, "the not-included list sits inside the terms fold");
  assert.doesNotMatch(pricing, /<details[^>]*\sopen[\s>=]/, "all folds start closed");
  assert.match(pricing, /\{ext\.pxIncluded\}/);
  assert.match(pricing, /\{ext\.pxExcluded\}/);
  assert.match(pricing, /\{scope\.title\}/);
  // Fold one: what the package includes, then what the subscription includes. Fold two: not included, on request, payment.
  const fold2 = pricing.slice(terms);
  assert.ok(pricing.indexOf("included.map") > inc && pricing.indexOf("included.map") < terms);
  assert.ok(pricing.indexOf("scope.included") > inc && pricing.indexOf("scope.included") < terms);
  for (const key of ["excluded.map", "scope.request", "scope.pay"]) assert.ok(fold2.includes(key), `${key} is in the terms fold`);
  // The reference-price disclosure is not hidden inside a fold, and no competitor range is printed.
  assert.ok(note < inc);
  assert.doesNotMatch(pricing, /pxLocal|market\.local|v2-pr-local/);
  assert.doesNotMatch(pricing, /className="v2-pr-sow"/, "no flat two-column list any more");
});

test("R22-7: scope, extras and payment are in pricing only; AI & Video keeps AI Smart Support and the video", () => {
  assert.doesNotMatch(ai, /scope\.|kind === "pricing"|kind === "enquiry"/);
  assert.match(ai, /copy\.ai\.tag/);
  assert.match(ai, /copy\.video\.soon/);
  assert.doesNotMatch(assemble, /navBrief|addonsNote|target: \{ kind: "(pricing|enquiry)"/, "no pricing / brief entries or duplicate add-on sentence in the assembled copy");
  assert.deepEqual(parseV2Hash("#scope", FEED_ORDER), { kind: "pricing" });
  assert.deepEqual(parseV2Hash("#pricing", FEED_ORDER), { kind: "pricing" });
  assert.equal(hashFor({ kind: "pricing" }), "#pricing");
});

test("R22-8: AI Smart Support and the demo video stay honestly labelled in every locale", () => {
  for (const code of LOCALE_CODES) {
    const g = getGrowth(code);
    const ext = getExt(code);
    for (const [key, value] of Object.entries({ aiTag: g.gAiTag, aiBody: g.gC2b, soon: g.vSoon, subscriptionAi: g.gS2, pk1: ext.pk1, pk2: ext.pk2, pk3: ext.pk3, pkM: ext.pkM, ask: ext.pxAsk, inc: ext.pxIncluded, exc: ext.pxExcluded, terms: g.termsT })) {
      assert.ok(typeof value === "string" && value.trim().length > 0, `${code}.${key}`);
    }
    assert.ok(g.gAiTag !== g.vSoon);
  }
  const en = getGrowth("en");
  assert.equal(en.gAiTag, "Coming soon");
  assert.match(en.gC2b, /Not open yet/);
  assert.equal(en.gS2, `${en.tSupport}, coming soon`);
  assert.match(en.vSoon, /coming soon/i);
});

test("R22-9: RTL and small screens: logical properties, no fixed widths, wrapped text", () => {
  for (const code of LOCALE_CODES) assert.ok(["ltr", "rtl"].includes(localeDir(code)));
  assert.deepEqual(LOCALE_CODES.filter((c) => localeDir(c) === "rtl").sort(), ["ar", "fa", "ur"]);
  const rules = css.split("\n").filter((l) => /^\.v2-pr(-|\{| )/.test(l)).join("\n");
  assert.doesNotMatch(rules, /(^|[;{])(left|right|margin-left|margin-right|padding-left|padding-right|text-align:(left|right))\s*:/m);
  assert.match(css, /\.v2-pr-pick\{[^}]*text-align:start/);
  assert.match(css, /\.v2-pr-name\{[^}]*overflow-wrap:anywhere/);
  assert.match(pricing, /<bdi dir="ltr">\{formatMoney\(amount, market\.currency\)\}<\/bdi>/, "amounts stay left-to-right inside RTL pages");
});

test("R22-9: primary buttons keep white text over the .v2 button colour reset", () => {
  const css = read("src/app/studio/v2.css");
  assert.match(css, /\.v2 \.v2-btn-primary\{[^}]*color:#fff/, "specificity beats `.v2 button{color:inherit}`");
});
