// Regression tests for the R13 audit follow-up: steel-weight rounding (C1),
// preview search-engine isolation (A1-A3) and the phone layout fixes (B1/B6).
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { steelWeightTonnes } from "../../src/lib/studio/tool-math.ts";
import { applyPreviewIsolation, auditPreviewIsolation, isPlaceholderBody } from "./preview-isolation.mjs";

const root = new URL("../../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");

// ---- C1: SteelWeight rounding --------------------------------------------

const PROFILES = [22.4, 42.2, 66.3, 42.3, 117, 73.1];

test("steel weight rounds half-up to 0.01 t without float error", () => {
  assert.equal(steelWeightTonnes(66.3, 1.5, 100), "9.95"); // IPE 400 x 1.5 m x 100 = 9,945 kg; floats gave 9.94
  assert.equal(steelWeightTonnes(66.3, 12, 20), "15.91"); // 15,912 kg
  assert.equal(steelWeightTonnes(117, 24, 2000), "5,616.00"); // thousands separator, two decimals
  assert.equal(steelWeightTonnes(22.4, 0.5, 1), "0.01"); // 11.2 kg
  assert.equal(steelWeightTonnes(22.4, 0.5, 0), "0.00");
});

test("steel weight matches an exact integer reference for every UI combination", () => {
  // kg = kgm10 * len2 * qty / 20 and t*100 = kg / 10, so half-up hundredths are
  // floor((kgm10 * len2 * qty + 100) / 200) using integers only.
  let checked = 0;
  for (const kgm of PROFILES) {
    const kgm10 = Math.round(kgm * 10);
    for (let len2 = 1; len2 <= 48; len2++) {
      for (let qty = 1; qty <= 2000; qty++) {
        const hundredths = Math.floor((kgm10 * len2 * qty + 100) / 200);
        const expected = `${Math.floor(hundredths / 100).toLocaleString("en-US")}.${String(hundredths % 100).padStart(2, "0")}`;
        const got = steelWeightTonnes(kgm, len2 / 2, qty);
        if (got !== expected) assert.equal(got, expected, `${kgm} kg/m x ${len2 / 2} m x ${qty}`);
        checked++;
      }
    }
  }
  assert.equal(checked, PROFILES.length * 48 * 2000);
});

test("the SteelWeight demo uses the exact helper", () => {
  const tool = read("src/components/studio/DemoTool.tsx");
  assert.match(tool, /steelWeightTonnes\(prof\.kgm, len, qty\)/);
  assert.doesNotMatch(tool, /n\(kg \/ 1000, 2\)/);
});

// ---- A1: preview export isolation ------------------------------------------

function fixture(overrides = {}) {
  const dir = mkdtempSync(join(tmpdir(), "studio-iso-"));
  mkdirSync(join(dir, "studio", "en"), { recursive: true });
  const noindex = '<meta name="robots" content="noindex, nofollow"/>';
  writeFileSync(join(dir, "studio.html"), `<html><head>${noindex}</head></html>`);
  writeFileSync(join(dir, "studio", "en.html"), `<html><head>${noindex}</head></html>`);
  writeFileSync(join(dir, "studio", "privacy.html"), `<html><head>${noindex}</head></html>`);
  writeFileSync(join(dir, "studio", "en", "request.html"), `<html><head>${noindex}</head></html>`);
  writeFileSync(join(dir, "about.html"), '<html><head><meta name="robots" content="index, follow"/></head></html>');
  writeFileSync(join(dir, "sitemap.xml"), '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://www.sourcerating.com/</loc></url></urlset>');
  writeFileSync(join(dir, "ads.txt"), "google.com, pub-0, DIRECT");
  writeFileSync(join(dir, "llms.txt"), "# SourceRating\n> https://www.sourcerating.com/about");
  writeFileSync(join(dir, "robots.txt"), "User-agent: *\nAllow: /\nSitemap: https://www.sourcerating.com/sitemap.xml\n");
  for (const [name, content] of Object.entries(overrides)) writeFileSync(join(dir, name), content);
  return dir;
}

test("a raw export is flagged and the isolation step fixes every finding", () => {
  const dir = fixture();
  try {
    const before = auditPreviewIsolation(dir);
    assert.ok(before.some((p) => p.includes("sitemap.xml")));
    assert.ok(before.some((p) => p.includes("ads.txt")));
    assert.ok(before.some((p) => p.includes("llms.txt")));
    assert.ok(before.some((p) => p.includes("X-Frame-Options")));
    assert.ok(before.some((p) => p.includes("frame-ancestors")));
    assert.ok(before.some((p) => p.includes("Permissions-Policy")));
    assert.ok(before.some((p) => p.includes("Access-Control-Allow-Origin")));
    assert.ok(before.some((p) => p.includes("robots.txt")));
    assert.ok(before.some((p) => p.includes("_headers")));

    applyPreviewIsolation(dir);
    assert.deepEqual(auditPreviewIsolation(dir), []);
    assert.equal(readFileSync(join(dir, "robots.txt"), "utf8"), "User-agent: *\nDisallow: /\n");
    assert.match(readFileSync(join(dir, "_headers"), "utf8"), /X-Robots-Tag: noindex, nofollow, noarchive/);
    // N1: placeholders stay at the production-only URLs (empty, no production URLs)
    for (const name of ["sitemap.xml", "ads.txt", "llms.txt"]) {
      assert.ok(existsSync(join(dir, name)), `${name} placeholder kept`);
      assert.ok(isPlaceholderBody(name, readFileSync(join(dir, name), "utf8")), `${name} is only a placeholder`);
    }
    assert.doesNotMatch(readFileSync(join(dir, "sitemap.xml"), "utf8"), /<url>|<loc>|sourcerating\.com/);
    // A4: security headers, no wildcard CORS
    const headers = readFileSync(join(dir, "_headers"), "utf8");
    assert.match(headers, /X-Frame-Options: DENY/);
    assert.match(headers, /Content-Security-Policy: frame-ancestors 'none'/);
    assert.match(headers, /Permissions-Policy: /);
    assert.match(headers, /^\s*! Access-Control-Allow-Origin\s*$/m);
    assert.doesNotMatch(headers, /^\s*Access-Control-Allow-Origin:/m);
    // main-site pages are covered by the header rather than rewritten
    assert.ok(readFileSync(join(dir, "about.html"), "utf8").includes("index, follow"));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("the audit allows placeholders but rejects production URLs in them", () => {
  const dir = fixture();
  try {
    applyPreviewIsolation(dir);
    assert.deepEqual(auditPreviewIsolation(dir), []);
    writeFileSync(join(dir, "sitemap.xml"), '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://www.sourcerating.com/</loc></url></urlset>');
    writeFileSync(join(dir, "ads.txt"), "google.com, pub-4813203643604350, DIRECT");
    writeFileSync(join(dir, "llms.txt"), "# comment\nhttps://www.sourcerating.com/about");
    const problems = auditPreviewIsolation(dir);
    for (const name of ["sitemap.xml", "ads.txt", "llms.txt"]) assert.ok(problems.some((p) => p.startsWith(name)), name);
    rmSync(join(dir, "ads.txt"));
    assert.ok(auditPreviewIsolation(dir).some((p) => p.startsWith("ads.txt") && p.includes("missing")));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("the audit rejects indexable Studio pages, production canonicals and hreflang", () => {
  const dir = fixture();
  try {
    applyPreviewIsolation(dir);
    writeFileSync(join(dir, "studio", "privacy.html"), '<html><head><meta name="robots" content="index, follow"/></head></html>');
    writeFileSync(
      join(dir, "studio", "en.html"),
      '<html><head><meta name="robots" content="noindex"/><link rel="canonical" href="https://www.sourcerating.com/studio/en"/><link rel="alternate" hrefLang="de" href="https://www.sourcerating.com/studio/de"/></head></html>',
    );
    const problems = auditPreviewIsolation(dir);
    assert.ok(problems.some((p) => p.startsWith("studio/privacy.html") && p.includes("noindex")));
    assert.ok(problems.some((p) => p.startsWith("studio/en.html") && p.includes("canonical")));
    assert.ok(problems.some((p) => p.startsWith("studio/en.html") && p.includes("hreflang")));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("build and deploy scripts enforce the isolation audit", () => {
  const build = read("scripts/studio/build-worker.mjs");
  assert.match(build, /applyPreviewIsolation\(targetDir\)/);
  assert.match(build, /auditPreviewIsolation\(targetDir\)/);
  const deploy = read("scripts/studio/deploy-pages.mjs");
  assert.match(deploy, /auditPreviewIsolation\(outDir\)/);
  assert.match(deploy, /robots\.txt/);
  assert.match(deploy, /x-robots-tag/);
  // production inputs are never rewritten
  assert.match(read("public/robots.txt"), /Allow: \//);
});

// ---- A2 / A3: noindex and canonical ----------------------------------------

test("every Studio route has a noindex default, including the non-locale pages", () => {
  const layout = read("src/app/studio/layout.tsx");
  assert.match(layout, /export const metadata[\s\S]*robots: \{ index: false, follow: false \}/);
  for (const page of ["page.tsx", "privacy/page.tsx", "credits/page.tsx", "request/page.tsx"]) {
    assert.ok(existsSync(new URL(`src/app/studio/${page}`, root)), `src/app/studio/${page} exists under the noindex layout`);
  }
});

test("preview builds drop the production canonical and hreflang", () => {
  const seo = read("src/lib/studio/seo.ts");
  assert.match(seo, /STUDIO_STATIC_EXPORT === "true"/);
  assert.match(seo, /if \(STUDIO_PREVIEW_BUILD\) return undefined/);
  for (const page of ["page.tsx", "request/page.tsx", "privacy/page.tsx", "credits/page.tsx"]) {
    const src = read(`src/app/studio/[locale]/${page}`);
    assert.match(src, /studioAlternates\(/, `${page} goes through studioAlternates`);
    assert.doesNotMatch(src, /canonical: `\$\{siteConfig\.url\}/, `${page} has no hard-coded production canonical`);
  }
  const metadata = read("src/lib/metadata.ts");
  assert.match(metadata, /previewStudioRoute/);
  assert.match(metadata, /alternates: previewStudioRoute \? undefined/);
});

// ---- B1 / B6 / hero: phone layout --------------------------------------------

function block(css, startMarker) {
  const i = css.lastIndexOf(startMarker);
  assert.ok(i >= 0, `${startMarker} present`);
  return css.slice(i);
}

test("step badges sit in their own gutter on phones", () => {
  const css = block(read("src/app/studio/studio.css"), "Phone fixes (R13");
  const mobile = css.slice(css.indexOf("@media(max-width:860px)"));
  assert.match(mobile, /\.st-step:first-child\{padding:[^}]*padding-inline-start:52px/);
  assert.match(mobile, /\.st-step-num[^{]*\{top:12px;inset-inline-start:0/);
  assert.doesNotMatch(mobile, /inset-inline-start:-\d+px/, "no negative badge offsets that clip");
});

test("filter chips fade only where more chips are hidden", () => {
  const css = read("src/app/studio/studio.css");
  assert.match(css, /\.sf-chips\[data-more-end\]\{--sf-fade-e:\d+px\}/);
  assert.match(css, /\[dir="rtl"\] \.sf-chips\{[^}]*to left/);
  const feed = read("src/components/studio/StudioFeed.tsx");
  assert.match(feed, /data-more-start/);
  assert.match(feed, /data-more-end/);
  assert.match(feed, /Math\.abs\(el\.scrollLeft\)/);
});

test("the phone hero is shorter than the previous 62vh minimum", () => {
  const css = block(read("src/app/studio/studio.css"), "Phones: shorter hero");
  assert.match(css, /\.st \.st-hero\{min-height:0\}/);
});
