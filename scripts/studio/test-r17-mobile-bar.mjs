// Regression tests for R17: honest AI Smart Support status, billing wording,
// demo-video "in production" state, the phone bottom app bar (landing + demo,
// RTL-safe) and the template layout polish. Source-level checks, no browser.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { LOCALE_CODES } from "../../src/lib/studio/i18n.ts";
import { getGrowth } from "../../src/lib/studio/growth-i18n.ts";
import { DEMO_VIDEO } from "../../src/lib/studio/demo-video.ts";

const root = new URL("../../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8").replace(/\r\n/g, "\n");
const en = getGrowth("en");
const css = read("src/app/studio/studio.css");
const r17 = css.slice(css.indexOf("Bottom app bar: thumb-zone actions"));

test("R17-1: AI Smart Support is labelled 'coming soon' in every locale, without internal wording", () => {
  assert.equal(en.gAiTag, "Coming soon");
  assert.equal(getGrowth("zh").gAiTag, "即将推出");
  assert.match(en.gC2b, /Not open yet/);
  assert.equal(en.gS2, `${en.tSupport}, coming soon`);
  const internal = /demo stage|agreed in writing|once built|planned,? not live|in production|SOW|Sermuna/i;
  for (const k of ["gAiTag", "gC2b", "gS2", "smUpT", "smUpB", "smAiT", "smAiB", "aiEnd", "vSoon"]) assert.doesNotMatch(en[k], internal, `en.${k} has no internal wording`);
  assert.doesNotMatch(en.vBody, new RegExp(en.tSupport), "the video blurb does not promise an AI walkthrough");
  const scripts = { zh: /[一-鿿]/, ar: /[؀-ۿ]/, fa: /[؀-ۿ]/, ur: /[؀-ۿ]/, ru: /[Ѐ-ӿ]/, th: /[฀-๿]/ };
  for (const code of LOCALE_CODES) {
    const g = getGrowth(code);
    for (const k of ["gAiTag", "gC2b", "gS2", "bT", "bP1", "bP2", "bP3", "bP4", "vBody", "vSoon"]) {
      assert.ok(typeof g[k] === "string" && g[k].length > 3, `${code}.${k} present`);
      if (code !== "en") assert.notEqual(g[k], en[k], `${code}.${k} is localized`);
      if (scripts[code]) assert.match(g[k], scripts[code], `${code}.${k} uses the locale script`);
    }
    assert.ok(g.gS2.includes(g.tSupport), `${code}.gS2 still names the product`);
  }
});

test("R17-2: billing wording covers cycle, stages and over-allowance usage without absolutes", () => {
  assert.match(en.bP1, /monthly or yearly/);
  assert.match(en.bP2, /in stages/);
  assert.match(en.bP2, /deposit/);
  assert.match(en.bP3, /beyond the agreed allowance/);
  assert.doesNotMatch(en.bP3, /AI/, "no example of a feature that is not live");
  assert.match(en.bP4, /confirmed with you in writing before it is charged/);
  const all = [en.bP1, en.bP2, en.bP3, en.bP4].join(" ");
  assert.doesNotMatch(all, /\b(unlimited|free forever|always|never|guarantee)/i);
  const comp = read("src/components/studio/StudioGrowth.tsx");
  assert.match(comp, /g\.gAiTag/);
  assert.match(comp, /className="sg-pay"/);
  assert.match(comp, /\[g\.bP1, g\.bP2, g\.bP3, g\.bP4\]/);
});

test("R17-3: demo video is a quiet 'coming soon' placeholder until a same-origin file exists", () => {
  if (DEMO_VIDEO !== null) assert.match(DEMO_VIDEO.src, /^\/[^/]/, "a published video is a same-origin path");
  assert.equal(en.vSoon, "Walkthrough video coming soon");
  assert.doesNotMatch(`${en.vBody} ${en.vSoon}`, /in production/i, "no duplicated 'in production' wording");
  assert.notEqual(en.vSoon, en.gAiTag);
  const comp = read("src/components/studio/StudioGrowth.tsx");
  assert.doesNotMatch(comp, /https?:\/\//);
  assert.match(comp, /sg-video-slot/);
});

test("R17-4: bottom app bar is wired into the landing and every demo page", () => {
  const bar = read("src/components/studio/AppBar.tsx");
  assert.match(bar, /<nav className="ab"/);
  assert.match(bar, /aria-current/);
  const demo = read("src/components/studio/DemoSite.tsx");
  assert.match(demo, /ws-page mx mx-\$\{mode\} has-ab/);
  assert.match(demo, /<AppBar items=\{barItems\}/);
  for (const key of ['key: ""', 'key: "products"', 'key: "services"', 'key: "contact"', 'key: "exit"']) assert.ok(demo.includes(key), `demo bar item ${key}`);
  assert.match(demo, /primary: !v2/, "the classic demo highlights Contact; the v2 sample moves Studio and Enquire to the floating dock (R26)");
  assert.match(demo, /ariaLabel=\{dict\.dExit\}/);
  const landing = read("src/components/studio/StudioLanding.tsx");
  assert.match(landing, /ws-page st has-ab/);
  assert.match(landing, /<AppBar items=\{barItems\}/);
  assert.match(landing, /variant="bar"/);
  const sw = read("src/components/studio/LocaleSwitcher.tsx");
  assert.match(sw, /variant === "bar"/);
});

test("R17-5: app bar CSS: phone-only, thumb zone, safe area, RTL-safe", () => {
  assert.match(css, /\.ab\{display:none\}/, "hidden by default (desktop keeps the header nav)");
  assert.match(r17, /@media\(max-width:768px\)\{\s*\.ab\{display:block;position:fixed;inset-inline:0;bottom:0/);
  assert.match(r17, /env\(safe-area-inset-bottom\)/);
  assert.match(r17, /min-height:52px/, "touch targets are at least 44px");
  assert.match(r17, /\[dir="rtl"\] \.ab-flip\{transform:scaleX\(-1\)\}/);
  assert.match(r17, /\.has-ab>footer\{padding-bottom:calc\(76px/, "the bar never covers the footer");
  assert.match(r17, /\.has-ab \.mx-menu/, "the demo header Menu button is replaced on phones");
  assert.match(r17, /\.has-ab \.st-nav \.st-lang\{display:none\}/);
  for (const mode of ["swiss", "obsidian", "euro", "nippon", "heavy", "glass"]) assert.match(r17, new RegExp(`\\.mx-${mode}\\{--ab-bg`), `${mode} bar colours`);
  // Logical properties only, so the bar mirrors with dir="rtl".
  assert.doesNotMatch(r17, /(?:margin|padding)-(?:left|right)|[^-]left:|[^-]right:/);
  // The header menu and nav links switch at the same 768px as the bar.
  assert.match(css, /@media\(max-width:768px\)\{\.st-nav-links\{display:none\}/);
  assert.match(css, /@media\(max-width:768px\)\{\.st-mobile-menu\{display:block\}/);
  // Selectors inside the bar are scoped to its own list, not the language list.
  assert.match(r17, /\.ab>ul\{/);
});

test("R17-6: template layout polish: figure grid, tool width, phone density", () => {
  const demo = read("src/components/studio/DemoSite.tsx");
  assert.match(demo, /className="mx-figs"/);
  assert.doesNotMatch(demo, /height: 170/);
  assert.match(css, /\.mx-figs\{display:grid;grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
  assert.match(css, /@media\(max-width:560px\)\{\.mx-figs\{gap:12px 10px\}\.mx-figs img\{height:96px\}/);
  assert.match(css, /\.dt-body\{max-width:none\}/);
  assert.match(css, /\.mx-grid4\.mx-swiss-grid\{grid-template-columns:minmax\(0,1fr\)\}/);
});

test("R17-7: join the studio test script", () => {
  assert.match(read("package.json"), /test-r17-mobile-bar\.mjs/);
});
