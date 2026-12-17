// Regression tests for round 23: the language sheet always shows readable rows in all
// 13 languages and works on a phone (outside the bottom bar). The ticked add-ons that this
// file used to cover are now the price configurator, tested in test-r24-cart-pricing.mjs.
// Source-level checks; no browser (the live check is in the release run).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { LOCALES, LOCALE_CODES, RTL_LOCALES, getDict } from "../../src/lib/studio/i18n.ts";

const root = new URL("../../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8").replace(/\r\n/g, "\n");
const switcher = read("src/components/studio/LocaleSwitcher.tsx");
const assemble = read("src/components/studio/v2/StudioV2.tsx");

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
