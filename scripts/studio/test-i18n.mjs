import { test } from "node:test";
import assert from "node:assert/strict";
import { LOCALES, LOCALE_CODES, getDict, localeDir } from "../../src/lib/studio/i18n.ts";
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
