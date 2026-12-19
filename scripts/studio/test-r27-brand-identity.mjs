// Regression tests for round 27: the SR Studio brand identity on the v2 shell.
//  1. a pure-vector SR mark (graphite rounded square, daylight "SR", cobalt full stop, oak rule),
//     a horizontal "SR Studio" wordmark, the logo link still without prefetch, the mark as favicon,
//  2. the daylight-studio palette on the v2 shell, the dock and the language list (sample pages keep
//     their own template colours),
//  3. the type system: Plus Jakarta Sans / Inter / IBM Plex Mono, all with system fallbacks and no
//     build-time font fetch,
//  4. the existing core behaviour is not touched (USD 890 cart, 13 language rows, 4-item sample bar + dock).
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { LOCALES } from "../../src/lib/studio/i18n.ts";
import { PRICES } from "../../src/lib/studio/cart.ts";

const root = new URL("../../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8").replace(/\r\n/g, "\n");
const css = read("src/app/studio/v2.css");
const studioCss = read("src/app/studio/studio.css");
const mark = read("src/components/studio/v2/SrStudioMark.tsx");
const markSvg = read("public/brand/sr-studio-mark.svg");
const exp = read("src/components/studio/v2/V2Experience.tsx");
const layout = read("src/app/studio/layout.tsx");
const rootLayout = read("src/app/layout.tsx");
const switcher = read("src/components/studio/LocaleSwitcher.tsx");
const demo = read("src/components/studio/DemoSite.tsx");
const dock = read("src/components/studio/v2/V2SampleEnquire.tsx");
const pkg = JSON.parse(read("package.json"));

const BRAND = { graphite: "#18202A", daylight: "#F6F4EF", cobalt: "#1D5FD6", oak: "#B69268", slate: "#646E7A" };

// ---- 1. Logo ---------------------------------------------------------------------------

test("R27-1: the SR mark is pure vector in the five brand colours", () => {
  for (const hex of [BRAND.graphite, BRAND.daylight, BRAND.cobalt, BRAND.oak]) {
    assert.ok(mark.includes(hex), `component uses ${hex}`);
    assert.ok(markSvg.toUpperCase().includes(hex), `favicon uses ${hex}`);
  }
  assert.match(mark, /<svg[^>]*viewBox="0 0 64 64"/);
  assert.match(mark, /<rect width="64" height="64" rx="14"/, "rounded square, radius about 22% of the side");
  assert.match(mark, /<circle[^>]*fill=\{cobalt\}/, "cobalt full stop on the R");
  assert.match(mark, /<rect x="10" y="48\.5"[^>]*fill=\{oak\}/, "oak rule under the letters");
  assert.doesNotMatch(mark + markSvg, /<image|data:image|href="[^"#]/, "no bitmap");
  assert.doesNotMatch(mark + markSvg, /<text\b/, "letters are drawn, not typeset, so no font is needed");
});

test("R27-2: the top bar shows mark + 'SR' (heading font, graphite) + 'Studio' (text font, slate); the link does not prefetch", () => {
  assert.match(exp, /<Link href=\{home\} prefetch=\{false\} className="v2-logo" aria-label="SourceRating Studio">/);
  assert.match(exp, /<SrStudioMark size=\{34\} className="v2-logo-mark" \/>/);
  assert.match(exp, /<span className="v2-logo-sr">SR<\/span>/);
  assert.match(exp, /<span className="v2-logo-studio">Studio<\/span>/);
  assert.match(css, /\.v2-logo-sr\{font-family:var\(--font-jakarta\),"Plus Jakarta Sans"[^}]*font-weight:800[^}]*color:#18202a\}/i);
  assert.match(css, /\.v2-logo-studio\{font-family:var\(--font-inter\),Inter[^}]*font-weight:500[^}]*color:#646e7a\}/i);
  assert.match(css, /\.v2-logo-word\{[^}]*direction:ltr;unicode-bidi:isolate\}/, "reads SR Studio in right-to-left pages too");
  assert.match(css, /\.v2-h1\{[^}]*letter-spacing:-\.02em;word-spacing:\.08em/, "heading words stay apart");
  assert.match(css, /@media\(max-width:599px\)\{[^@]*\.v2-logo-mark\{width:30px;height:30px\}/, "narrow phones: slightly smaller mark");
});

test("R27-3: one tab icon for the whole site: the SR mark, set once on the root layout", () => {
  assert.ok(existsSync(new URL("public/brand/sr-studio-mark.svg", root)));
  assert.ok(existsSync(new URL("public/brand/sr-apple-touch-icon.png", root)));
  assert.match(rootLayout, /icons:\s*\{\s*icon:\s*\[\{\s*url:\s*"\/brand\/sr-studio-mark\.svg",\s*type:\s*"image\/svg\+xml"/);
  assert.match(rootLayout, /apple:\s*\[\{\s*url:\s*"\/brand\/sr-apple-touch-icon\.png"/);
  assert.doesNotMatch(rootLayout, /source-rating-mark|rel="icon"/);
  assert.doesNotMatch(layout, /icons:/, "Studio routes inherit it, Apple icon included");
  assert.match(markSvg, /<svg[^>]*viewBox="0 0 64 64"/);
});

// ---- 2. Palette ------------------------------------------------------------------------

test("R27-4: v2 tokens: daylight canvas, white cards, graphite ink, slate text, cobalt action, oak detail", () => {
  assert.match(css, /--v2-bg:#f6f4ef/i);
  assert.match(css, /--v2-card:#fff/i);
  assert.match(css, /--v2-fg:#18202a/i);
  assert.match(css, /--v2-mute:#646e7a/i);
  assert.match(css, /--v2-blue:#1d5fd6/i);
  assert.match(css, /--v2-blue-h:#174eb5/i);
  assert.match(css, /--v2-blue-wash:rgba\(29,95,214,\.06\)/);
  assert.match(css, /--v2-oak:#b69268/i);
  assert.match(css, /--v2-hair:rgba\(24,32,42,\.09\)/);
  assert.doesNotMatch(css, /#0071e3|#0077ed|#f5f5f7|#1d1d1f|#6e6e73|#d2d2d7|#7a5200/i, "no leftover Apple palette");
  assert.doesNotMatch(css, /color:#000\b|background:#000\b/i, "no pure black");
});

test("R27-5: selection states and the oak detail", () => {
  assert.match(css, /\.v2-ex-item input:checked\+\.v2-ex-box\{background:var\(--v2-blue\)/, "ticked: cobalt square (white tick)");
  assert.match(css, /\.v2-ex-radio::after\{[^}]*background:var\(--v2-blue\)/, "single choice: cobalt dot");
  assert.match(css, /\.v2-ex-item input:checked\{background:rgba\(29,95,214,\.06\)\}/);
  assert.match(css, /\.v2-btn-primary,\.v2 \.v2-btn-primary\{background:var\(--v2-blue\);color:#fff/);
  assert.match(css, /\.v2 :focus-visible\{outline:2px solid var\(--v2-blue\)/);
  assert.match(css, /\.v2-h1::after\{[^}]*background:var\(--v2-oak\)/, "one small oak rule under the heading");
  assert.match(css, /\.v2-tag\{[^}]*rgba\(182,146,104/, "oak tag edge");
});

test("R27-6: the sample dock follows the palette; the sample templates keep their own colours", () => {
  assert.match(studioCss, /\.v2-dock\[data-tone="light"\]\{background:rgba\(24,32,42,\.88\)/, "graphite frost on light samples");
  assert.match(studioCss, /\.v2-dock\[data-tone="dark"\]\{background:rgba\(246,244,239,\.9\)/, "daylight frost on dark samples");
  assert.match(studioCss, /\.v2-dock a\.v2-dock-enquire\{background:#1d5fd6/);
  assert.match(studioCss, /\.v2-dock a\.v2-dock-enquire:hover\{background:#174eb5\}/);
  assert.match(studioCss, /\.v2-return a\{[^}]*color:#1d5fd6/);
  assert.doesNotMatch(css, /\.(dc|mx|tpl)-[a-z-]+\{/, "v2.css does not restyle the six sample templates");
});

test("R27-7: the language list takes the brand palette in v2 only; classic Studio keeps its own", () => {
  assert.match(switcher, /brand\?: boolean/);
  assert.match(switcher, /pick: "rgba\(29, 95, 214, 0\.08\)", pickText: "#1D5FD6"/);
  assert.match(switcher, /pick: "#eef3f6"/, "classic default unchanged");
  const uses = exp.match(/<LocaleSwitcher [^>]*brand \/>/g) ?? [];
  assert.equal(uses.length, 2, "top bar and phone bar");
  assert.match(css, /\.v2-lang-pop\{font-family:var\(--font-inter\),Inter/);
});

// ---- 3. Type ---------------------------------------------------------------------------

test("R27-8: type tokens, fallbacks, mono figures; core fonts are self-hosted via next/font/google", () => {
  assert.match(css, /--v2-font-head:var\(--font-jakarta\),"Plus Jakarta Sans",-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif/);
  assert.match(css, /--v2-font-body:var\(--font-inter\),Inter,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC"/);
  assert.match(css, /--v2-font-mono:var\(--font-ibm-mono\),"IBM Plex Mono",ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace/);
  assert.match(css, /\.v2 h1,\.v2 h2,\.v2 h3\{font-family:var\(--v2-font-head\)\}/);
  for (const sel of [".v2-base-price", ".v2-ex-price", ".v2-qty-n", ".v2-cart-total", ".v2-est-total strong"]) {
    const rule = css.split("\n").find((l) => l.includes(`${sel}{`));
    assert.ok(rule, `${sel} exists`);
    assert.match(rule, /font-family:var\(--v2-font-mono\)/, `${sel}: mono`);
    assert.match(rule, /font-variant-numeric:tabular-nums/, `${sel}: tabular figures`);
  }
  assert.match(rootLayout, /from "next\/font\/google"/);
  for (const fn of ["Plus_Jakarta_Sans", "Inter", "IBM_Plex_Mono", "IBM_Plex_Sans_Arabic"]) {
    assert.ok(rootLayout.includes(fn), `${fn} is self-hosted in root layout`);
  }
  assert.match(rootLayout, /display:\s*"swap"/);
  assert.doesNotMatch(layout, /fonts\.googleapis\.com/, "studio layout carries no duplicate Google Fonts link");
  assert.doesNotMatch(read("src/components/insight/InsightHeader.tsx"), /fonts\.googleapis\.com/, "insight header carries no page-level Google Fonts link");
});

test("R27-9: right-to-left keeps the Arabic faces first; CJK, Thai and Korean fall back to system fonts", () => {
  assert.match(css, /\[dir="rtl"\]\{--v2-font-head:var\(--font-ibm-arabic\),"IBM Plex Sans Arabic","Noto Kufi Arabic"/);
  assert.match(css, /--v2-font-body:var\(--font-ibm-arabic\),"IBM Plex Sans Arabic","Noto Kufi Arabic","Noto Nastaliq Urdu",var\(--font-inter\),Inter/);
  assert.match(css, /"PingFang SC","Noto Sans SC"/, "CJK fallbacks");
});

// ---- 4. Nothing else moved -------------------------------------------------------------

test("R27-10: core behaviour is intact: $890 base, 13 languages, four-item sample bar + dock, domain functions", () => {
  assert.equal(PRICES.base, 890);
  assert.equal(PRICES.langCommon, 120);
  assert.equal(PRICES.langRtl, 150);
  assert.equal(LOCALES.length, 13);
  assert.match(demo, /V2SampleDock/);
  assert.match(dock, /data-sample-dock/);
  assert.match(dock, /className="v2-dock-enquire"/);
  assert.match(studioCss, /\.v2-dock\{position:fixed;inset-inline-end:10px;top:calc\(env\(safe-area-inset-top\) \+ 4px\)/, "top-end corner, top-left in RTL");
  for (const f of ["functions/api/domains"]) assert.ok(existsSync(new URL(f, root)), `${f} still present`);
  assert.ok(pkg.scripts["test:studio"].includes("test-r27-brand-identity.mjs"), "this file runs in test:studio");
});
