// Regression tests for round 23: the language sheet always shows readable rows in all
// 13 languages, and the pricing view lets a buyer tick extras (template, brochure, video,
// more languages) that travel, with the plan, template and company, into the enquiry mail.
// Source-level checks plus the pure helpers; no browser (the live check is in the release run).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { LOCALES, LOCALE_CODES, RTL_LOCALES, getDict } from "../../src/lib/studio/i18n.ts";
import { getPick, PICK_LOCALES } from "../../src/lib/studio/pick-i18n.ts";
import { V2_EXTRAS, V2_EXTRA_EN, enquiryMailto, isV2Extra, toggleExtra } from "../../src/lib/studio/v2.ts";

const root = new URL("../../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8").replace(/\r\n/g, "\n");
const switcher = read("src/components/studio/LocaleSwitcher.tsx");
const pricing = read("src/components/studio/v2/V2Pricing.tsx");
const enquiry = read("src/components/studio/v2/V2Enquiry.tsx");
const extrasSrc = read("src/components/studio/v2/V2Extras.tsx");
const exp = read("src/components/studio/v2/V2Experience.tsx");
const assemble = read("src/components/studio/v2/StudioV2.tsx");
const css = read("src/app/studio/v2.css");

const mail = (args) => new URL(enquiryMailto({ email: "studio@example.test", industryEn: "Trading", company: "", ...args }).replace("mailto:", "mailto://"));

test("R23-1: the language sheet has 13 non-empty, distinct rows and labels in every language", () => {
  assert.equal(LOCALES.length, 13);
  assert.equal(new Set(LOCALES.map((l) => l.native)).size, 13, "no two rows read the same");
  for (const l of LOCALES) {
    assert.ok(l.native.trim().length >= 2, `${l.code}: native name is not empty`);
    assert.doesNotMatch(l.native, /undefined|null|[{}]|^\w+(\.\w+)+$/, `${l.code}: no key-like text`);
    assert.equal(l.dir, RTL_LOCALES.includes(l.code) ? "rtl" : "ltr", `${l.code}: direction`);
  }
  for (const code of LOCALE_CODES) {
    const t = getDict(code);
    for (const key of ["langSearch", "langSelect"]) {
      const v = t[key];
      assert.equal(typeof v, "string", `${code}.${key} is text`);
      assert.ok(v.trim().length >= 2, `${code}.${key} is not empty`);
      assert.notEqual(v, key, `${code}.${key} is not the raw key`);
      assert.doesNotMatch(v, /undefined|\[object|\{\w+\}/, `${code}.${key} has no unresolved placeholder`);
    }
  }
  // The sheet needs the same two labels in the v2 page copy.
  assert.match(assemble, /langSearch: t\.langSearch/);
  assert.match(assemble, /langSelect: t\.langSelect/);
});

test("R23-2: the phone language sheet is outside the bottom bar and immune to its CSS", () => {
  // The bar's rules (flex-row ul, 11px column buttons, one-row li, backdrop-filter that
  // re-anchors fixed children) squeezed 13 rows into slivers; so the bar variant is a portal.
  assert.match(switcher, /import \{ createPortal \} from "react-dom"/);
  assert.match(switcher, /open && \(variant === "bar" \? createPortal\(popup, document\.body\) : popup\)/);
  // Even in the page, the list resets every property the bar sets on ul / li / button.
  assert.match(switcher, /<ul role="listbox"[^>]*style=\{\{ display: "block"/);
  assert.match(switcher, /<li key=\{l\.code\} role="presentation" style=\{\{ display: "block", width: "auto", flex: "none" \}\}>/);
  assert.match(switcher, /flexDirection: "row"/);
  assert.match(switcher, /overflow: "visible"/);
  assert.match(switcher, /minHeight: 44/);
  // Each row prints the language's own name, with the tick after it only for the current one.
  assert.match(switcher, /\{l\.native\}<\/span>/);
  assert.match(switcher, /l\.code === locale \? <Check/);
  // Search text is 16px (no iOS zoom) and the sheet closes on outside press and Escape.
  assert.match(switcher, /fontSize: 16/);
  assert.match(switcher, /e\.key === "Escape"/);
  assert.match(switcher, /popRef\.current\?\.contains\(target\)/);
});

test("R23-3: the tick-to-choose copy exists, in full, in all 13 languages", () => {
  assert.deepEqual([...PICK_LOCALES].sort(), [...LOCALE_CODES].sort());
  const keys = Object.keys(getPick("en"));
  assert.deepEqual(keys.sort(), ["addBro", "addLang", "addNote", "addT", "addTpl", "addVid", "easy1", "easy2", "easy3", "easyT", "sumT"].sort());
  for (const code of LOCALE_CODES) {
    const p = getPick(code);
    assert.deepEqual(Object.keys(p).sort(), keys, `${code}: same keys as English`);
    for (const key of keys) {
      assert.ok(p[key].trim().length >= 3, `${code}.${key} is not empty`);
      assert.doesNotMatch(p[key], /undefined|\[object|\{\w+\}/, `${code}.${key} has no unresolved placeholder`);
      // "Brochure / catalogue" is the same word in French and Vietnamese; everything else must differ from English.
      const sameWord = key === "addBro" && (code === "fr" || code === "vi");
      if (code !== "en" && !sameWord) assert.notEqual(p[key], getPick("en")[key], `${code}.${key} is translated, not an English copy`);
    }
    // No price is invented: ticking adds no amount anywhere in the copy.
    for (const key of keys) assert.doesNotMatch(p[key], /[$€£¥]|USD|EUR|\d{3,}/, `${code}.${key} carries no price`);
  }
  assert.equal(getPick("xx"), getPick("en"), "an unknown language falls back to English");
});

test("R23-4: the plain-language notes cover domain, hosting/email/accounts, and what the buyer supplies", () => {
  const en = getPick("en");
  assert.match(en.easy1, /domain/i);
  assert.match(en.easy2, /hosting/i);
  assert.match(en.easy2, /not in the price/i);
  assert.match(en.easy3, /logo/i);
  assert.match(en.easy3, /not included/i);
  assert.match(en.addNote, /no price/i);
  assert.match(en.addNote, /in writing/i);
  // No stacked technical jargon in the notes a first-time buyer reads.
  for (const key of ["easy1", "easy2", "easy3"]) assert.doesNotMatch(en[key], /DNS|nameserver|SSL|TLS|CDN|registrar|SMTP/i, `${key} stays plain`);
});

test("R23-5: toggling extras keeps a fixed order, never repeats, and rejects unknown keys", () => {
  assert.deepEqual([...V2_EXTRAS], ["template", "brochure", "video", "languages"]);
  assert.deepEqual(Object.keys(V2_EXTRA_EN), [...V2_EXTRAS]);
  assert.deepEqual(Object.keys(getPick("en")).filter((k) => /^add(Tpl|Bro|Vid|Lang)$/.test(k)).length, 4);
  assert.deepEqual(toggleExtra([], "video"), ["video"]);
  assert.deepEqual(toggleExtra(["video"], "template"), ["template", "video"], "display order, not click order");
  assert.deepEqual(toggleExtra(["template", "video"], "video"), ["template"], "a second tick removes it");
  assert.deepEqual(toggleExtra(["brochure"], "brochure"), []);
  assert.equal(isV2Extra("video"), true);
  assert.equal(isV2Extra("price"), false);
  assert.equal(isV2Extra(undefined), false);
});

test("R23-6: the enquiry mail carries plan, extras, template and company (English, no invented price)", () => {
  const href = enquiryMailto({
    email: "studio@example.test",
    industryEn: "Trading",
    company: " Acme Metals ",
    plan: { name: "Export", price: "from USD 1,490", market: "US" },
    extras: ["template", "brochure", "video", "languages"],
  });
  const url = new URL(href.replace("mailto:", "mailto://"));
  assert.equal(url.searchParams.get("subject"), "Studio preview request - Trading - Acme Metals - Plan Export");
  assert.equal(
    url.searchParams.get("body"),
    "Template: Trading\r\nCompany: Acme Metals\r\nPlan: Export (from USD 1,490, market US)\r\nExtras: Build on the chosen template, Brochure / catalogue, Promo video, Extra languages",
  );
  // Extras alone (no plan) still go through; an empty or unknown list adds no line.
  assert.equal(mail({ extras: ["video"] }).searchParams.get("body"), "Template: Trading\r\nExtras: Promo video");
  assert.equal(mail({ extras: [] }).searchParams.get("body"), "Template: Trading");
  assert.equal(mail({}).searchParams.get("body"), "Template: Trading");
  assert.equal(mail({ extras: ["nope"] }).searchParams.get("body"), "Template: Trading");
  // A non-Latin company name survives the round trip.
  assert.equal(mail({ company: "宏远金属", extras: ["brochure"] }).searchParams.get("body"), "Template: Trading\r\nCompany: 宏远金属\r\nExtras: Brochure / catalogue");
  // Ticking adds no amount to the mail: the only price is the plan's own "from" line.
  assert.doesNotMatch(href, /Extras[^&]*USD/);
});

test("R23-7: pricing and the enquiry share one ticked list, built from native checkboxes", () => {
  assert.match(extrasSrc, /<input type="checkbox" checked=\{extras\.includes\(key\)\} onChange=\{\(\) => onExtras\(toggleExtra\(extras, key\)\)\} \/>/);
  assert.match(extrasSrc, /<div className="v2-ex" role="group" aria-labelledby="v2-ex-t">/);
  assert.match(extrasSrc, /<h3 id="v2-ex-t">\{pick\.addT\}<\/h3>/);
  assert.doesNotMatch(extrasSrc, /<legend/);
  assert.match(extrasSrc, /V2_EXTRAS\.map\(\(key\) =>/);
  assert.match(extrasSrc, /key === "template" && templateTitle \? <small>\{templateTitle\}<\/small>/, "the first tick names the template in focus");
  assert.match(pricing, /<V2Extras pick=\{pick\} extras=\{extras\} onExtras=\{onExtras\} templateTitle=\{templateTitle\} note \/>/);
  assert.match(enquiry, /\{manualIntake && <V2Extras pick=\{pick\} extras=\{extras\} onExtras=\{onExtras\} templateTitle=\{chosen\.title\} \/>\}/);
  assert.match(enquiry, /extras,\n\s*\}\);/, "the mail is built with the ticked extras");
  assert.equal((exp.match(/useState<V2Extra\[\]>/g) ?? []).length, 1, "one state serves both views");
  assert.match(assemble, /pick: getPick\(locale\)/);
});

test("R23-8: the pricing view reads plan, then ticks, then plain notes, then one summary and one action", () => {
  const order = ["v2-pr-list", "<V2Extras", 'className="v2-easy"', "v2-fine\">{ext.pxNote}", 'className="v2-pr-sum"', "v2-pr-cta", 'data-terms="included"'];
  let at = -1;
  for (const marker of order) {
    const i = pricing.indexOf(marker, at + 1);
    assert.ok(i > at, `${marker} comes after the previous block`);
    at = i;
  }
  assert.match(pricing, /aria-live="polite"/, "the summary is announced when ticks change");
  assert.match(pricing, /summary = \[\.\.\.\(plan \? \[planName\[plan\]\] : \[\]\), \.\.\.extras\.map\(\(k\) => labels\[k\]\)\]/);
  assert.match(pricing, /summary\.length > 0 &&/, "no empty summary line");
  // The existing collapsed included / not included / terms structure stays.
  assert.match(pricing, /data-terms="included"/);
  assert.match(pricing, /data-terms="terms"/);
  assert.match(pricing, /<details className="v2-acc"/);
  assert.match(css, /\.v2-ex-item input:checked\+\.v2-ex-box/);
  assert.match(css, /\.v2-ex-item input\{position:absolute/);
  assert.match(css, /\.v2-pr-cta\{width:100%;min-height:52px/);
  // A fieldset legend sits on the card's top border; a labelled group with a heading stays inside the white card.
  assert.match(css, /\.v2-ex h3\{margin:0;padding:12px 2px 4px;/);
  assert.doesNotMatch(css, /\.v2-ex legend/);
});
