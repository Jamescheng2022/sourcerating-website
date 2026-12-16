import { test } from "node:test";
import assert from "node:assert/strict";
import { LOCALES, LOCALE_CODES, getDict, getPreviewChrome, localeDir } from "../../src/lib/studio/i18n.ts";
import { getDemoContent } from "../../src/lib/studio/demo-i18n.ts";
import { STUDIO_TEMPLATES } from "../../src/lib/studio/core.ts";

test("13 locales registered with correct directions", () => {
  assert.equal(LOCALES.length, 13);
  assert.deepEqual(LOCALE_CODES, ["en", "es", "zh", "ar", "fa", "ru", "th", "pt", "fr", "tr", "ur", "id", "vi"]);
  for (const rtl of ["ar", "fa", "ur"]) assert.equal(localeDir(rtl), "rtl", rtl);
  assert.equal(localeDir("ru"), "ltr");
});

test("every locale dictionary is fully translated (key parity, no English leakage)", () => {
  const en = getDict("en");
  const enKeys = Object.keys(en);
  for (const code of LOCALE_CODES) {
    const dict = getDict(code);
    assert.deepEqual(Object.keys(dict).sort(), [...enKeys].sort(), `${code} key set`);
    for (const key of enKeys) {
      assert.ok(typeof dict[key] === "string" && dict[key].trim().length > 0, `${code}.${key} empty`);
    }
    if (code !== "en") {
      // Headline + form submit must not silently fall back to English.
      assert.notEqual(dict.heroTitleA, en.heroTitleA, `${code}.heroTitleA falls back to English`);
      assert.notEqual(dict.fSubmit, en.fSubmit, `${code}.fSubmit falls back to English`);
      assert.notEqual(dict.navTemplates, en.navTemplates, `${code}.navTemplates falls back to English`);
    }
  }
});

test("preview chrome is localized and RTL for fa/ar/ur", () => {
  const en = getPreviewChrome("en");
  for (const code of ["fa", "ar", "ur"]) {
    const chrome = getPreviewChrome(code);
    const dict = getDict(code);
    assert.equal(localeDir(code), "rtl");
    for (const key of ["banner", "revisionLine", "confirmPrefix", "footer", "lastNote", "photo"]) {
      assert.ok(chrome[key].trim().length > 0, `${code}.${key} empty`);
      assert.notEqual(chrome[key], en[key], `${code}.${key} falls back to English`);
    }
    // Placeholders the preview replaces must survive translation.
    assert.match(chrome.banner, /\{date\}/, `${code}.banner date placeholder`);
    assert.match(chrome.revisionLine, /\{revision\}/, `${code}.revisionLine revision placeholder`);
    assert.match(chrome.revisionLine, /\{date\}/, `${code}.revisionLine date placeholder`);
    // The script used must be the locale's own, not Latin transliteration.
    const arabicScript = /[\u0600-\u06FF]/;
    assert.match(chrome.banner, arabicScript, `${code}.banner uses the locale script`);
    assert.match(dict.pvApprove, arabicScript, `${code}.pvApprove uses the locale script`);
  }
});

test("demo content translated for every locale and template", () => {
  for (const code of LOCALE_CODES) {
    for (const tpl of STUDIO_TEMPLATES) {
      const c = getDemoContent(code, tpl.slug);
      assert.ok(c.tagline.length > 2, `${code}/${tpl.slug} tagline`);
      assert.ok(c.about.length > 20, `${code}/${tpl.slug} about`);
      assert.equal(c.products.length, 3, `${code}/${tpl.slug} products`);
      assert.equal(c.services.length, 3, `${code}/${tpl.slug} services`);
      if (code !== "en") {
        const enContent = getDemoContent("en", tpl.slug);
        assert.notEqual(c.tagline, enContent.tagline, `${code}/${tpl.slug} tagline falls back to English`);
        assert.notEqual(c.products[0], enContent.products[0], `${code}/${tpl.slug} product falls back to English`);
      }
    }
  }
});

test("feed, demo-tool and pricing strings are complete in all 13 locales", async () => {
  const { getExt, EXT_LOCALES } = await import("../../src/lib/studio/ext-i18n.ts");
  assert.deepEqual([...EXT_LOCALES].sort(), [...LOCALE_CODES].sort());
  const en = getExt("en");
  const keys = Object.keys(en);
  for (const code of LOCALE_CODES) {
    const d = getExt(code);
    assert.deepEqual(Object.keys(d).sort(), [...keys].sort(), `${code} ext key set`);
    for (const k of keys) assert.ok(typeof d[k] === "string" && d[k].trim().length > 0, `${code}.${k} empty`);
    if (code !== "en") {
      for (const k of ["feedTitle", "companyPh", "pxIncluded", "pxExcluded", "i1", "x1", "pxNote"]) {
        assert.notEqual(d[k], en[k], `${code}.${k} falls back to English`);
      }
    }
  }
});

test("every locale has a default market with complete local pricing", async () => {
  const { DEFAULT_MARKET, MARKETS, PACKAGE_KEYS, getMarket, formatMoney, marketName } = await import("../../src/lib/studio/markets.ts");
  for (const code of LOCALE_CODES) {
    const m = getMarket(DEFAULT_MARKET[code]);
    assert.equal(m.code, DEFAULT_MARKET[code], `${code} default market exists`);
    assert.ok(marketName(m.code, code).length > 1, `${code} market name`);
  }
  for (const m of MARKETS) {
    assert.match(m.currency, /^[A-Z]{3}$/);
    for (const k of PACKAGE_KEYS) assert.ok(m.prices[k] > 0, `${m.code}.${k}`);
    assert.ok(m.prices.launch < m.prices.export && m.prices.export < m.prices.global, `${m.code} tiers ascend`);
    assert.ok(m.maintenance > 0 && m.local[0] < m.local[1], `${m.code} maintenance and local range`);
  }
  // Latin digits and ISO code, so RTL pages show the same unambiguous figure.
  assert.equal(formatMoney(14900000, "VND"), "VND 14,900,000");
  assert.equal(formatMoney(699, "USD"), "USD 699");
});
