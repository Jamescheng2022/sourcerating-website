// Regression tests for the 13-language copy review (R15): one maintenance and
// SOW wording, market-first currency, terminology (PEB, photo credits), residual
// English in every locale, softened promises and the English-screenshot tag.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { LOCALE_CODES, getDict } from "../../src/lib/studio/i18n.ts";
import { getExt } from "../../src/lib/studio/ext-i18n.ts";
import { getDemoContent } from "../../src/lib/studio/demo-i18n.ts";
import { getDemoNote } from "../../src/lib/studio/demo-notes.ts";
import { STUDIO_TEMPLATES } from "../../src/lib/studio/core.ts";
import { CREDITS } from "../../src/lib/studio/credits.ts";
import {
  DEFAULT_MARKET, LOCAL_AGENCY_USD_BAND, MARKETS, MARKET_STORAGE_KEY, getMarket, marketForRegion, resolveMarket,
} from "../../src/lib/studio/markets.ts";

const root = new URL("../../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const has30 = (s) => /(?:30|۳۰)/.test(s);

test("D1: the launch step, SOW list and maintenance card tell one story in 13 languages", () => {
  const en = getDict("en");
  assert.match(en.step4b, /within 30 days after launch/);
  assert.match(en.step4b, /Annual maintenance is optional and quoted separately/);
  assert.doesNotMatch(en.step4b, /first year/i, "no 'first year of maintenance included' claim");
  for (const code of LOCALE_CODES) {
    const d = getDict(code);
    const x = getExt(code);
    assert.ok(has30(d.step4b), `${code}.step4b names the 30-day fix window`);
    assert.ok(has30(x.i8), `${code}.i8 names the 30-day fix window`);
    // The launch step must not promise included maintenance in any language.
    if (code !== "en") assert.notEqual(d.step4b, en.step4b, `${code}.step4b translated`);
    // Maintenance stays an optional, separately quoted item.
    assert.notEqual(x.pkMd, "", `${code}.pkMd`);
  }
  assert.match(getExt("en").pkMd, /^Optional/);
  assert.match(getExt("en").i8, /as set out in the written quote/);
  assert.doesNotMatch(getExt("en").i8, /Two revision rounds/);
});

test("promises are softened: no guaranteed one-day reply, no 'no data stored', no hard 14-day text", () => {
  const en = getDict("en");
  assert.doesNotMatch(en.mailNote, /within one business day/i);
  assert.doesNotMatch(en.mailNote, /no data is stored/i);
  assert.match(en.mailNote, /usually within 1–2 business days/);
  assert.doesNotMatch(en.mailNote, /guarantee/i);
  assert.match(getDict("zh").mailNote, /通常在 1–2 个工作日内/);
  assert.doesNotMatch(getDict("zh").mailNote, /不存储任何数据/);
  for (const code of LOCALE_CODES) {
    const d = getDict(code);
    assert.doesNotMatch(d.pvUnavailableBody, /14|۱۴/, `${code}.pvUnavailableBody has no hard day count`);
    assert.doesNotMatch(d.privStore, /accessible only to|只有 Studio/i, `${code}.privStore avoids 'only'`);
  }
  assert.match(en.privStore, /14 days by default/);
});

test("market-first pricing: the currency follows the market, not the page language", () => {
  // No multi-country language is tied to one country's currency by default.
  for (const code of ["ar", "fa", "es", "pt", "fr", "en"]) {
    assert.equal(getMarket(DEFAULT_MARKET[code]).currency, "USD", `${code} defaults to the neutral USD reference`);
  }
  assert.notEqual(getMarket(DEFAULT_MARKET.ar).currency, "AED");
  assert.equal(resolveMarket("ar", {}).source, "default");

  // Strongest signal first: ?market=, the visitor's own choice, time zone, language region, default.
  assert.deepEqual(resolveMarket("ar", { param: "sa", stored: "AE", timeZone: "Asia/Dubai", languages: ["ar-EG"] }), { code: "SA", source: "param" });
  assert.deepEqual(resolveMarket("ar", { stored: "SA", timeZone: "Asia/Dubai" }), { code: "SA", source: "stored" });
  assert.deepEqual(resolveMarket("ar", { timeZone: "Asia/Dubai", languages: ["ar-SA"] }), { code: "AE", source: "timezone" });
  assert.deepEqual(resolveMarket("ar", { languages: ["en-US", "ar-SA"] }), { code: "US", source: "language" });
  assert.deepEqual(resolveMarket("ar", { languages: ["ar-SA"] }), { code: "SA", source: "language" });
  assert.deepEqual(resolveMarket("pt", { languages: ["pt-BR"] }), { code: "BR", source: "language" });
  assert.deepEqual(resolveMarket("es", { timeZone: "America/Mexico_City" }), { code: "MX", source: "timezone" });
  assert.deepEqual(resolveMarket("fr", { timeZone: "Europe/Paris" }), { code: "EU", source: "timezone" });
  assert.deepEqual(resolveMarket("ru", { timeZone: "Asia/Almaty" }), { code: "CIS", source: "timezone" });
  // Unsupported regions and junk fall through instead of guessing a neighbour's currency.
  assert.deepEqual(resolveMarket("ar", { languages: ["ar-EG"], timeZone: "Africa/Cairo" }), { code: "US", source: "default" });
  assert.deepEqual(resolveMarket("ar", { param: "ZZ", stored: "<script>" }), { code: "US", source: "default" });
  assert.equal(marketForRegion("EG"), null);
  assert.equal(marketForRegion("de"), "EU");
  assert.equal(marketForRegion(null), null);

  const pricing = read("src/components/studio/StudioPricing.tsx");
  assert.match(pricing, /resolveMarket\(/);
  assert.match(pricing, /MARKET_STORAGE_KEY/);
  assert.doesNotMatch(pricing, /useState\(DEFAULT_MARKET/, "the market is no longer fixed by the page language");
  assert.match(pricing, /onChange=\{\(e\) => choose\(e\.target\.value\)\}/, "manual market switch kept");
  assert.equal(MARKET_STORAGE_KEY, "sr-studio-market");
  assert.doesNotMatch(pricing, /fetch\(|cdn-cgi|ipapi|geolocation/i, "no network or IP lookup for the fallback");
});

test("the market data keeps one reference rate; the pricing view no longer shows a competitor range", () => {
  const [lo, hi] = LOCAL_AGENCY_USD_BAND;
  for (const m of MARKETS) {
    const rate = m.prices.launch / 699;
    assert.ok(Math.abs(m.local[0] / (lo * rate) - 1) < 0.05, `${m.code} low end tracks the package rate`);
    assert.ok(Math.abs(m.local[1] / (hi * rate) - 1) < 0.05, `${m.code} high end tracks the package rate`);
    assert.ok(m.prices.launch < m.local[0], `${m.code} launch price sits below the local reference range`);
    assert.ok(m.prices.global < m.local[1], `${m.code} top package sits inside or below the range`);
  }
  assert.deepEqual(getMarket("US").local, [3000, 15000]);
  assert.match(getExt("en").pxNote, /^Starting reference prices/);
  assert.doesNotMatch(getExt("en").pxNote, /agency|same reference rate/i);
  assert.equal("pxLocal" in getExt("en"), false, "the local-agency label is gone from the dictionary");
});

test("terminology: PEB is a pre-engineered / portal-frame system, never 'prestressed'", () => {
  assert.doesNotMatch(getDemoContent("zh", "construction-steel").products.join(""), /预应力/);
  assert.match(getDemoContent("zh", "construction-steel").products[1], /轻钢门式刚架/);
  assert.match(getDemoContent("zh", "construction-steel").products[1], /PEB/);
  assert.match(getDemoContent("en", "construction-steel").products[1], /Pre-engineered steel \(PEB\)/);
  for (const code of LOCALE_CODES) {
    assert.match(getDemoContent(code, "construction-steel").products[1], /PEB/, `${code} keeps the PEB designation`);
  }
  assert.match(read("src/lib/studio/core.ts"), /Pre-engineered steel \(PEB\) frames/);
});

test("photo credits are not translated as financial credit (ar, fa)", () => {
  for (const code of ["ar", "fa"]) {
    const d = getDict(code);
    for (const key of ["creditsLink", "creditsTitle", "dLayoutNote"]) {
      assert.doesNotMatch(d[key], /ائتمان|اعتبار/, `${code}.${key} must not use the financial-credit word`);
    }
  }
  assert.match(getDict("ar").creditsLink, /حقوق الصور/);
  assert.match(getDict("fa").creditsLink, /منبع/);
});

test("residual English: non-Latin locales carry no stray English words", () => {
  const allowed = new Set(["SourceRating", "Studio", "PDF", "Office", "docx", "xlsx", "pptx", "ERP", "CRM", "RTL", "SEO", "SSL", "B2B", "MB", "RFQ", "CNC", "NDT", "PEB", "WhatsApp", "English", "App", "e-mail", "QC", "ISO", "ASTM", "EN", "GB", "FOB", "CIF", "IPE", "HEA", "HEB", "UC", "CIS", "kN", "kW", "rpm", "mm"]);
  const stray = (text) =>
    (text.replace(/\{[^}]*\}/g, "").match(/[A-Za-z][A-Za-z'-]*/g) ?? [])
      .map((w) => w.replace(/-+$/, ""))
      .filter((w) => w.length >= 2 && !allowed.has(w));
  for (const code of ["zh", "ar", "fa", "ru", "th", "ur"]) {
    const texts = [];
    for (const [k, v] of Object.entries(getDict(code))) texts.push([`dict.${k}`, v]);
    for (const [k, v] of Object.entries(getExt(code))) texts.push([`ext.${k}`, v]);
    for (const t of STUDIO_TEMPLATES) {
      const c = getDemoContent(code, t.slug);
      for (const s of [c.tagline, c.about, ...c.products, ...c.services, getDemoNote(code, t.slug)]) texts.push([`demo.${t.slug}`, s]);
    }
    for (const [where, text] of texts) {
      if (typeof text !== "string") continue;
      // The mailto subject / own e-mail address are not page copy.
      assert.deepEqual(stray(text), [], `${code} ${where}: ${text.slice(0, 80)}`);
    }
  }
  for (const code of ["ru", "tr", "id"]) {
    const all = [getDict(code).indPrecast, ...STUDIO_TEMPLATES.flatMap((t) => {
      const c = getDemoContent(code, t.slug);
      return [c.tagline, ...c.products, ...c.services];
    })];
    for (const s of all) assert.doesNotMatch(s, /precast/i, `${code}: "${s}"`);
  }
  assert.doesNotMatch(getDict("zh").priceTitle, /scope/i);
  assert.doesNotMatch(getDemoContent("ru", "professional-services").products.join(" "), /due diligence/i);
});

test("every locale has the new labels and none falls back to English", () => {
  const en = getExt("en");
  const enDict = getDict("en");
  for (const code of LOCALE_CODES) {
    const x = getExt(code);
    const d = getDict(code);
    for (const key of ["cardEn", "aMain", "aFooter", "aSections"]) {
      assert.ok(x[key].trim().length > 0, `${code}.${key}`);
      if (code !== "en") assert.notEqual(x[key], en[key], `${code}.${key} falls back to English`);
    }
    for (const key of ["creditsResize", "creditsCrop", "creditsAsPublished", "creditsPublicDomain", "creditsOwnAsset"]) {
      assert.ok(d[key].trim().length > 0, `${code}.${key}`);
      if (code !== "en") assert.notEqual(d[key], enDict[key], `${code}.${key} falls back to English`);
    }
  }
});

test("feed thumbnails: English screenshots are tagged on every other language", () => {
  const landing = read("src/components/studio/StudioLanding.tsx");
  assert.match(landing, /const sampleTag = locale === "en" \? undefined : ext\.cardEn/);
  assert.equal((landing.match(/sample: sampleTag/g) ?? []).length, 1, "every template card carries the tag");
  assert.match(read("src/components/studio/StudioFeed.tsx"), /card\.sample && <span className="sf-sample">/);
  assert.match(read("src/app/studio/studio.css"), /\.sf-sample\{[^}]*inset-inline-start/);
  // Every thumbnail the feed references exists on disk.
  for (const t of STUDIO_TEMPLATES) {
    for (const kind of ["desktop", "mobile"]) {
      assert.ok(readFileSync(new URL(`public/studio-previews/${t.slug}-${kind}.jpg`, root)).length > 2000, `${t.slug}-${kind}.jpg exists`);
    }
  }
});

test("navigation labels and credits notes are localized, not hard-coded English", () => {
  for (const file of ["DemoSite.tsx", "StudioLanding.tsx"]) {
    const src = read(`src/components/studio/${file}`);
    assert.doesNotMatch(src, /aria-label="(Demo|Studio)/, `${file} has no English aria-label`);
  }
  const info = read("src/components/studio/InfoPages.tsx");
  assert.match(info, /changeText\[c\.changes\]/);
  for (const c of CREDITS) assert.ok(["resize", "crop", "asPublished"].includes(c.changes), `${c.title} change kind`);
  const cta = read("src/components/studio/StudioEmailCta.tsx");
  assert.match(cta, /industryLabel\(t, template\.slug\)/, "the picked template is shown in the page language");
});
