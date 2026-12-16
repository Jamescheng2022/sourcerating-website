// Regression tests for the R14 audit follow-up: preview isolation extras
// (N2/N3), locale direction (A5), company-name filtering (A6), narrow-screen
// layout (B2-B8, N5) and numeric field robustness (C2/C3).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { sanitizeCompany, cleanCompanyInput, COMPANY_MAX } from "../../src/lib/studio/company.ts";

const root = new URL("../../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");

test("company names keep letters of every script, digits and business punctuation only", () => {
  assert.equal(sanitizeCompany("Acme & Sons, Ltd."), "Acme & Sons, Ltd.");
  assert.equal(sanitizeCompany("  Жуков  Стальконструкция "), "Жуков Стальконструкция");
  assert.equal(sanitizeCompany("شركة الفجر 2"), "شركة الفجر 2");
  assert.equal(sanitizeCompany("上海钢构(集团)"), "上海钢构(集团)");
  assert.equal(sanitizeCompany('<script>alert("x")</script>'), "scriptalert(x)/script"); // no angle brackets or quotes
  assert.doesNotMatch(sanitizeCompany("<img src=x onerror=alert(1)>"), /[<>=]/);
  assert.equal(sanitizeCompany("a\u0000b‮c​d"), "abcd"); // controls and bidi/zero-width marks
  assert.equal(sanitizeCompany("x".repeat(200)).length, COMPANY_MAX);
  assert.equal(sanitizeCompany(null), "");
  assert.equal(cleanCompanyInput("Acme "), "Acme "); // typing keeps the space between words
});

test("every company-name reader goes through the filter and the demo is tagged", () => {
  for (const file of ["DemoCompany.tsx", "StudioFeed.tsx", "StudioEmailCta.tsx"]) {
    assert.match(read(`src/components/studio/${file}`), /sanitizeCompany|cleanCompanyInput/, file);
  }
  const demo = read("src/components/studio/DemoCompany.tsx");
  assert.match(demo, /dc-tag/);
  assert.match(read("src/components/studio/DemoSite.tsx"), /demoLabel=\{dict\.demoWord\}/);
});

test("preview build: no production og:url, no Vercel analytics (N2/N3)", () => {
  const studioLayout = read("src/app/studio/layout.tsx");
  assert.match(studioLayout, /STUDIO_PREVIEW_BUILD \? \{ openGraph: \{ siteName: siteConfig\.name, type: "website"/);
  assert.doesNotMatch(studioLayout, /openGraph:[^}]*url/);
  const root = read("src/app/layout.tsx");
  assert.match(root, /STUDIO_STATIC_EXPORT !== "true" && \(/);
  assert.match(root, /<Analytics \/>/);
  assert.match(root, /<SpeedInsights \/>/);
  assert.ok(root.indexOf("STUDIO_STATIC_EXPORT !== \"true\"") < root.indexOf("<Analytics />"));
});

test("localized routes set lang and dir on the document (A5)", () => {
  const layout = read("src/app/studio/[locale]/layout.tsx");
  assert.match(layout, /<DocumentLocale lang=\{locale\} dir=\{localeDir\(locale\)\}/);
  const doc = read("src/components/studio/DocumentLocale.tsx");
  assert.match(doc, /setAttribute\("lang", lang\)/);
  assert.match(doc, /setAttribute\("dir", dir\)/);
});

test("narrow-screen CSS: wrapping, compact header, single column, adaptive grids (B2-B8)", () => {
  const css = read("src/app/studio/studio.css");
  const r14 = css.slice(css.indexOf("Narrow screens, long translations"));
  assert.match(r14, /overflow-wrap:anywhere;hyphens:auto/);
  assert.match(r14, /\.st-menu-btn\{white-space:nowrap/);
  assert.match(r14, /\.st-lang-name\{[^}]*text-overflow:ellipsis/);
  assert.match(r14, /\.st-nav-links a:nth-child\(4\)\{display:none\}/);
  assert.doesNotMatch(css, /\.st-nav-links\{min-width:0;overflow:hidden\}/);
  assert.match(r14, /@media\(max-width:360px\)\{[^@]*\.sf-feed\{columns:1\}[^@]*\.st-ind-grid\{grid-template-columns:minmax\(0,1fr\)\}/);
  assert.match(r14, /\.dt-result\{grid-template-columns:repeat\(auto-fit,minmax\(min\(100%,160px\),1fr\)\)\}/);
  assert.match(r14, /\.dt-result\.dt-result-wide\{/);
});

test("ChipRow observes size changes (N5)", () => {
  const feed = read("src/components/studio/StudioFeed.tsx");
  assert.match(feed, /new ResizeObserver\(sync\)/);
  assert.match(feed, /observer\?\.disconnect\(\)/);
});

test("count fields round and show the effective value; no setState in effects (C2/C3, lint)", () => {
  const tool = read("src/components/studio/DemoTool.tsx");
  assert.match(tool, /function effective\(raw: number, min: number, max: number, integer: boolean\)/);
  assert.match(tool, /Math\.round\(raw\)/);
  for (const name of ["samples", "qty", "suppliers"]) {
    assert.match(tool, new RegExp(`value=\\{${name}\\} set=\\{set\\w+\\} min=\\{1\\} max=\\{\\d+\\} integer`), name);
  }
  assert.match(tool, /className="dt-eff"/);
  const cta = read("src/components/studio/StudioEmailCta.tsx");
  assert.match(cta, /useSyncExternalStore/);
  assert.doesNotMatch(cta, /useEffect/);
});

test("eslint ignores the generated staging export and handles .cjs", () => {
  const cfg = read("eslint.config.mjs");
  assert.match(cfg, /cloudflare\/staging\/out\/\*\*/);
  assert.match(cfg, /\*\*\/\*\.cjs/);
});
