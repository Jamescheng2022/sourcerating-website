// Regression tests for the R16 positioning update: "AI Smart Support" and
// "Management Console" (no working codename), the site-keeps-growing story,
// subscription vs on-request SOW split, selectable layout directions and the
// demo walkthrough video slot. 13 languages, RTL scripts and the mobile CSS.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { LOCALE_CODES } from "../../src/lib/studio/i18n.ts";
import { getExt } from "../../src/lib/studio/ext-i18n.ts";
import { GROWTH_LOCALES, getGrowth } from "../../src/lib/studio/growth-i18n.ts";
import { DEMO_VIDEO } from "../../src/lib/studio/demo-video.ts";

const root = new URL("../../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const en = getGrowth("en");
const keys = Object.keys(en);

test("R16-1: growth copy exists in all 13 locales with the same keys", () => {
  assert.deepEqual([...GROWTH_LOCALES].sort(), [...LOCALE_CODES].sort());
  for (const code of LOCALE_CODES) {
    const g = getGrowth(code);
    assert.deepEqual(Object.keys(g).sort(), [...keys].sort(), `${code} key set`);
    for (const k of keys) assert.ok(typeof g[k] === "string" && g[k].trim().length >= 2, `${code}.${k} empty`);
    if (code !== "en") {
      for (const k of keys) assert.notEqual(g[k], en[k], `${code}.${k} falls back to English`);
    }
  }
});

test("R16-2: product names are fixed (AI Smart Support, Management Console) and no codename remains", () => {
  assert.equal(en.tConsole, "Management Console");
  assert.equal(en.tSupport, "AI Smart Support");
  assert.equal(getGrowth("zh").tConsole, "管理终端");
  assert.equal(getGrowth("zh").tSupport, "AI 智能客服");
  const codename = /sr[\s_-]*chat/i;
  const files = [];
  const walk = (dir) => {
    for (const name of readdirSync(new URL(dir, root))) {
      const rel = `${dir}${name}`;
      if (statSync(new URL(rel, root)).isDirectory()) walk(`${rel}/`);
      else if (/\.(tsx?|css|mjs)$/.test(name) && name !== "test-r16-positioning.mjs") files.push(rel);
    }
  };
  for (const dir of ["src/components/studio/", "src/lib/studio/", "src/app/studio/", "scripts/studio/"]) walk(dir);
  for (const rel of files) assert.doesNotMatch(read(rel), codename, `${rel} mentions the retired codename`);
  // The same two names are reused inside the locale's own copy, not swapped for a different label.
  for (const code of LOCALE_CODES) {
    const g = getGrowth(code);
    assert.ok(g.gS1.includes(g.tConsole), `${code}.gS1 uses the locale's Management Console name`);
    assert.ok(g.gS2.includes(g.tSupport), `${code}.gS2 uses the locale's AI Smart Support name`);
  }
});

test("R16-3: SOW keeps subscription items and on-request items apart", () => {
  const brochure = /Company Brochures/, video = /Showcase Videos/, template = /Custom Templates/;
  assert.match(en.gR1, brochure);
  assert.match(en.gR2, video);
  assert.match(en.gR3, template);
  assert.match(en.gS3, /no separate development fee per feature/);
  assert.match(en.gReqT, /separately in writing/);
  assert.match(en.gNote, /written quote you approve before any work starts/);
  assert.match(getExt("en").pkMd, /^Optional, quoted separately/);
  assert.match(getExt("en").pkMd, /new features and technical upgrades/);
  for (const code of LOCALE_CODES) {
    const g = getGrowth(code);
    const included = [g.gS1, g.gS2, g.gS3, g.gS4].join("\n");
    // Brochures, videos and custom templates are never listed as subscription items.
    assert.ok(!included.includes(g.gR1), `${code}: brochures sit in the on-request list only`);
    assert.ok(g.gR2.length > 10 && g.gR3.length > 5 && g.gR4.length > 10, `${code} on-request items present`);
    assert.ok(/(?:ERP)/.test(g.gR4), `${code}.gR4 names the integrations as separate`);
  }
});

test("R16-4: layouts are presented as selectable directions, not industry limits", () => {
  assert.match(en.feedLead, /Selectable layout directions, not industry limits/);
  assert.match(en.feedLead, /adapted to your own business and products/);
  const landing = read("src/components/studio/StudioLanding.tsx");
  assert.match(landing, /growth\.feedLead/);
  assert.match(landing, /<StudioGrowth g=\{growth\} \/>/);
  assert.match(landing, /id="platform"/);
});

test("R16-5: demo walkthrough video slot is safe in both states", () => {
  const comp = read("src/components/studio/StudioGrowth.tsx");
  assert.doesNotMatch(comp, /https?:\/\//, "no external link in the growth section");
  assert.match(comp, /DEMO_VIDEO/);
  assert.match(comp, /preload="none"/);
  if (DEMO_VIDEO === null) {
    assert.match(comp, /sg-video-slot/, "placeholder renders while no video is set");
  } else {
    assert.match(DEMO_VIDEO.src, /^\/[^/]/, "video is a same-origin path");
    assert.ok(existsSync(new URL(`public${DEMO_VIDEO.src}`, root)), "video file exists");
    assert.ok(statSync(new URL(`public${DEMO_VIDEO.src}`, root)).size < 20 * 1024 * 1024, "video is under 20 MiB");
    assert.doesNotMatch(DEMO_VIDEO.src, /youtu/, "no YouTube embed");
    if (DEMO_VIDEO.poster) assert.ok(existsSync(new URL(`public${DEMO_VIDEO.poster}`, root)), "poster exists");
  }
  for (const code of LOCALE_CODES) {
    const g = getGrowth(code);
    assert.ok(g.vTitle && g.vBody && g.vSoon, `${code} video copy`);
  }
});

test("R16-6: non-Latin locales use their own script and RTL locales keep RTL-safe CSS", () => {
  const scripts = { zh: /[一-鿿]/, ar: /[؀-ۿ]/, fa: /[؀-ۿ]/, ur: /[؀-ۿ]/, ru: /[Ѐ-ӿ]/, th: /[฀-๿]/ };
  for (const [code, re] of Object.entries(scripts)) {
    const g = getGrowth(code);
    for (const k of keys) assert.match(g[k], re, `${code}.${k} uses the locale script`);
  }
  const css = read("src/app/studio/studio.css");
  assert.match(css, /\[dir="rtl"\] \.sg-soon\{letter-spacing:0\}/);
  assert.match(css, /\.sg-grid\{display:grid;grid-template-columns:repeat\(4/);
  assert.match(css, /@media\(max-width:560px\)\{\.sg-grid\{grid-template-columns:1fr\}/);
  assert.match(css, /@media\(max-width:760px\)\{\.sg-video\{grid-template-columns:1fr/);
  // Physical left/right offsets would break RTL: only logical properties in the growth block.
  const block = css.slice(css.indexOf("Growth section"));
  assert.doesNotMatch(block, /(?:margin|padding)-(?:left|right)|[^-]left:|[^-]right:/);
});

test("R16-7: join the studio test script", () => {
  assert.match(read("package.json"), /test-r16-positioning\.mjs/);
  assert.ok(existsSync(join(new URL(".", root).pathname.replace(/^\/([A-Za-z]:)/, "$1"), "scripts/studio/test-r16-positioning.mjs")));
});
