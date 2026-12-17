// Regression tests for the v2 pricing view that outlived the move from three tiers to one
// price configurator (the cart itself is covered by test-r24-cart-pricing.mjs): AI & Video
// stays free of pricing text, AI Smart Support and the demo video stay honestly labelled in
// every locale, and the pricing styles keep working in right-to-left languages.
// Source-level checks plus the pure helpers; no browser.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { LOCALE_CODES, localeDir } from "../../src/lib/studio/i18n.ts";
import { getCart } from "../../src/lib/studio/cart-i18n.ts";
import { getGrowth } from "../../src/lib/studio/growth-i18n.ts";
import { FEED_ORDER } from "../../src/lib/studio/catalog.ts";
import { hashFor, parseV2Hash } from "../../src/lib/studio/v2.ts";

const root = new URL("../../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8").replace(/\r\n/g, "\n");
const pricing = read("src/components/studio/v2/V2Pricing.tsx");
const cartBar = read("src/components/studio/v2/V2Cart.tsx");
const ai = read("src/components/studio/v2/V2AiBody.tsx");
const assemble = read("src/components/studio/v2/StudioV2.tsx");
const css = read("src/app/studio/v2.css");

test("R22-7: pricing lives in the pricing view only; AI & Video keeps AI Smart Support and the video", () => {
  assert.doesNotMatch(ai, /scope\.|dict\.|cart\b|kind === "pricing"|kind === "enquiry"/);
  assert.match(ai, /copy\.ai\.tag/);
  assert.match(ai, /copy\.video\.soon/);
  assert.doesNotMatch(assemble, /navBrief|addonsNote|target: \{ kind: "(pricing|enquiry)"/, "no pricing / brief entries in the assembled copy");
  assert.deepEqual(parseV2Hash("#scope", FEED_ORDER), { kind: "pricing" });
  assert.deepEqual(parseV2Hash("#pricing", FEED_ORDER), { kind: "pricing" });
  assert.equal(hashFor({ kind: "pricing" }), "#pricing");
});

test("R22-8: AI Smart Support and the demo video stay honestly labelled in every locale", () => {
  for (const code of LOCALE_CODES) {
    const g = getGrowth(code);
    const cart = getCart(code);
    for (const [key, value] of Object.entries({ aiTag: g.gAiTag, aiBody: g.gC2b, soon: g.vSoon, subscriptionAi: g.gS2, cartAiTag: cart.aiTag, cartAiNotify: cart.aiNotify })) {
      assert.ok(typeof value === "string" && value.trim().length > 0, `${code}.${key}`);
    }
    assert.ok(g.gAiTag !== g.vSoon);
  }
  const en = getGrowth("en");
  assert.equal(en.gAiTag, "Coming soon");
  assert.match(en.gC2b, /Not open yet/);
  assert.equal(en.gS2, `${en.tSupport}, coming soon`);
  assert.match(en.vSoon, /coming soon/i);
  assert.equal(getCart("en").aiTag, "Coming soon");
});

test("R22-9: RTL and small screens: logical properties, no fixed widths, wrapped text", () => {
  for (const code of LOCALE_CODES) assert.ok(["ltr", "rtl"].includes(localeDir(code)));
  assert.deepEqual(LOCALE_CODES.filter((c) => localeDir(c) === "rtl").sort(), ["ar", "fa", "ur"]);
  const rules = css
    .split("\n")
    .filter((l) => /^\.v2-(pr|ex|base|lang|step|qty|bundle|style|dom|est|cart|enq)(-|\{| )/.test(l))
    .join("\n");
  assert.ok(rules.length > 800, "the configurator styles were found");
  assert.doesNotMatch(rules, /(^|[;{])(left|right|margin-left|margin-right|padding-left|padding-right|text-align:(left|right))\s*:/m);
  assert.match(css, /\.v2-dom-opt\{[^}]*text-align:start/);
  assert.match(css, /\.v2-ex-txt\{[^}]*overflow-wrap:anywhere/);
  assert.match(css, /\.v2-step-txt\{[^}]*overflow-wrap:anywhere/);
  // Amounts stay left-to-right inside right-to-left pages.
  assert.match(pricing, /<bdi dir="ltr"[^>]*>\{formatUsd\(PRICES\.base\)\}<\/bdi>/);
  assert.match(cartBar, /<bdi dir="ltr"[^>]*>\{formatUsd\(totals\.oneTime\)\}<\/bdi>/);
});

test("R22-9b: primary buttons keep white text over the .v2 button colour reset", () => {
  assert.match(css, /\.v2 \.v2-btn-primary\{[^}]*color:#fff/, "specificity beats `.v2 button{color:inherit}`");
});
