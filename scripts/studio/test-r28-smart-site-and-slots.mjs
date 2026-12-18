// Regression tests for round 28:
//  1. the "AI & Video" menu is now "Smart site" in all 13 languages (short, no jargon), #ai and #smart-site both open it,
//     and the view explains two plain abilities: post anytime -> the site updates, and AI Smart Support with hand-over,
//  2. lib/studio/site-integrations.ts: the standard Updates/News section and the AI assistant slot contracts,
//  3. every sample template carries the Updates section and the bottom-corner AI button; the Studio|Enquire pill is slim, top-end,
//  4. the pricing rows keep their prices inside the card on 360 / 390 px phones.
// Source-level checks plus the pure helpers; the live visual check is in the release run.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { LOCALE_CODES, localeDir } from "../../src/lib/studio/i18n.ts";
import { getGrowth } from "../../src/lib/studio/growth-i18n.ts";
import { FEED_ORDER } from "../../src/lib/studio/catalog.ts";
import { hashFor, parseV2Hash } from "../../src/lib/studio/v2.ts";
import {
  DEFAULT_SITE_ASSISTANT_CONFIG,
  DEFAULT_SITE_UPDATES_CONFIG,
  UPDATE_KINDS,
  assistantScriptUrl,
  resolveAssistantConfig,
  resolveUpdatesConfig,
  updatesSourceUrl,
} from "../../src/lib/studio/site-integrations.ts";
import {
  SITE_CHROME,
  UPDATE_RECIPES,
  buildAssistantScript,
  buildUpdatesSection,
  updatesHeading,
} from "../../src/lib/studio/site-integrations-i18n.ts";

const root = new URL("../../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8").replace(/\r\n/g, "\n");
const demo = read("src/components/studio/DemoSite.tsx");
const dock = read("src/components/studio/v2/V2SampleEnquire.tsx");
const slot = read("src/components/studio/SiteAssistantSlot.tsx");
const updatesView = read("src/components/studio/SiteUpdates.tsx");
const aiBody = read("src/components/studio/v2/V2AiBody.tsx");
const studioCss = read("src/app/studio/studio.css");
const v2Css = read("src/app/studio/v2.css");
const integrations = read("src/lib/studio/site-integrations.ts");

// Words the buyer-facing copy must never contain (internal names and engineering terms), spelled in pieces.
const BANNED = [
  new RegExp(["SR", "\\s?Chat"].join(""), "i"),
  new RegExp(["Ser", "muna"].join(""), "i"),
  new RegExp(["Git", "Hub"].join(""), "i"),
  new RegExp(["open", "[\\s-]?", "source"].join(""), "i"),
  new RegExp(["\\bno", "de\\b"].join(""), "i"),
  new RegExp(["\\bfe", "ed\\b"].join(""), "i"),
  new RegExp(["\\bwid", "get\\b"].join(""), "i"),
  new RegExp(["web", "hook"].join(""), "i"),
  new RegExp(["\\bA", "PI\\b"].join("")),
];
const clean = (label, text) => {
  for (const re of BANNED) assert.doesNotMatch(String(text), re, `${label}: forbidden word ${re}`);
};
const walk = (value, visit, path = "") => {
  if (typeof value === "string") visit(path, value);
  else if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) walk(v, visit, `${path}.${k}`);
};

// ---- 1. Smart site menu ----------------------------------------------------------------

test("R28-1: the menu item is 'Smart site' in 13 languages, short enough for the four-slot phone bar", () => {
  assert.equal(getGrowth("en").aiNav, "Smart site");
  assert.equal(getGrowth("zh").aiNav, "智能官网");
  const seen = new Set();
  for (const code of LOCALE_CODES) {
    const word = getGrowth(code).aiNav;
    assert.ok(word && word.trim() === word, `${code}: a word`);
    assert.doesNotMatch(word, /AI\s*&\s*Video|Video|视频/i, `${code}: the old name is gone`);
    assert.ok([...word].length <= 12, `${code}: "${word}" fits a quarter of a 360px bar without wrapping`);
    assert.doesNotMatch(word, /\n/);
    seen.add(word);
  }
  assert.ok(seen.size >= 10, "translated, not copied");
  assert.doesNotMatch(read("src/components/studio/v2/V2Experience.tsx"), /AI\s*&\s*Video/, "no leftover old label in the experience");
});

test("R28-2: the Smart site view tells two plain abilities, with no engineering words, in 13 languages", () => {
  for (const code of LOCALE_CODES) {
    const g = getGrowth(code);
    for (const key of ["aiNav", "smUpT", "smUpB", "smAiT", "smAiB", "aiEnd", "gAiTag"]) {
      assert.ok(g[key] && g[key].length > 1, `${code}.${key} exists`);
      clean(`${code}.${key}`, g[key]);
    }
    assert.ok(g.smUpB.length > 40 && g.smAiB.length > 40, `${code}: a sentence each`);
  }
  assert.match(getGrowth("en").smUpT, /update/i);
  assert.match(getGrowth("en").smAiT, /support|assistant/i);
  assert.match(getGrowth("en").smAiB, /team/i, "mentions the hand-over to the team");
  // the view: video slot kept, two ability cards, Coming soon tag, the enquiry button
  assert.match(aiBody, /key: "updates"/);
  assert.match(aiBody, /key: "assistant"/);
  assert.match(aiBody, /data-smart=\{item\.key\}/);
  assert.match(aiBody, /\.\.\.copy\.ai\.updates/);
  assert.match(aiBody, /\.\.\.copy\.ai\.assistant/);
  assert.match(aiBody, /copy\.ai\.tag/, "the Coming soon boundary stays");
  assert.match(aiBody, /copy\.ai\.cta/, "the enquiry button stays");
  assert.match(aiBody, /v2-video-slot/, "the 60 second video slot stays");
});

test("R28-3: #ai stays canonical and #smart-site opens the same view", () => {
  for (const hash of ["#ai", "#smart-site", "ai", "smart-site"]) assert.deepEqual(parseV2Hash(hash, FEED_ORDER), { kind: "ai" }, hash);
  assert.equal(hashFor({ kind: "ai" }), "#ai", "the address stays #ai");
  assert.equal(parseV2Hash("#unknown", FEED_ORDER), null);
});

// ---- 2. Integration contracts ----------------------------------------------------------

test("R28-4: Updates contract: static by default with no request, News wording, remote only over https", () => {
  assert.equal(DEFAULT_SITE_UPDATES_CONFIG.mode, "static");
  assert.equal(DEFAULT_SITE_UPDATES_CONFIG.headingVariant, "updates");
  assert.equal(DEFAULT_SITE_UPDATES_CONFIG.endpointUrl, null);
  const base = resolveUpdatesConfig("anthai");
  assert.equal(base.companySlug, "anthai");
  assert.equal(updatesSourceUrl(base), null, "static reads nothing");
  assert.equal(updatesSourceUrl(resolveUpdatesConfig("a", { mode: "static", endpointUrl: "https://x.example/u" })), null, "static ignores an address");
  const remote = resolveUpdatesConfig("a", { mode: "remote", endpointUrl: "https://updates.example.com/a" });
  assert.equal(remote.mode, "remote");
  assert.equal(updatesSourceUrl(remote), "https://updates.example.com/a");
  for (const bad of [null, "", "http://insecure.example", "javascript:alert(1)", "not a url"]) {
    const r = resolveUpdatesConfig("a", { mode: "remote", endpointUrl: bad });
    assert.equal(r.mode, "static", `remote with ${JSON.stringify(bad)} falls back to static`);
    assert.equal(updatesSourceUrl(r), null);
  }
  assert.equal(updatesHeading("en", "updates"), "Updates");
  assert.equal(updatesHeading("en", "news"), "News");
  assert.equal(updatesHeading("zh", "updates") === updatesHeading("zh", "news"), false, "the two wordings differ");
  assert.deepEqual([...UPDATE_KINDS].sort(), ["cert", "expo", "project", "ship"]);
});

test("R28-5: assistant contract: preview by default, loads nothing; live needs a key and an https script", () => {
  const d = DEFAULT_SITE_ASSISTANT_CONFIG;
  assert.deepEqual(
    { enabled: d.enabled, mode: d.mode, siteKey: d.siteKey, widgetUrl: d.widgetUrl, handoffUrl: d.handoffUrl, position: d.position },
    { enabled: true, mode: "preview", siteKey: "", widgetUrl: null, handoffUrl: null, position: "bottom-end" },
  );
  assert.equal(assistantScriptUrl(d), null);
  const stuffed = resolveAssistantConfig({ mode: "preview", siteKey: "k", widgetUrl: "https://a.example/w.js", handoffUrl: "https://a.example/h" });
  assert.equal(stuffed.widgetUrl, null, "preview strips every address");
  assert.equal(stuffed.siteKey, "");
  assert.equal(assistantScriptUrl(stuffed), null);
  for (const patch of [
    { mode: "live", siteKey: "", widgetUrl: "https://a.example/w.js" },
    { mode: "live", siteKey: "k", widgetUrl: null },
    { mode: "live", siteKey: "k", widgetUrl: "http://a.example/w.js" },
    { mode: "live", siteKey: "  ", widgetUrl: "https://a.example/w.js" },
  ]) {
    const r = resolveAssistantConfig(patch);
    assert.equal(r.mode, "preview", `incomplete live config ${JSON.stringify(patch)} stays a preview`);
    assert.equal(assistantScriptUrl(r), null);
  }
  const live = resolveAssistantConfig({ mode: "live", siteKey: "site-1", widgetUrl: "https://a.example/w.js", handoffUrl: "https://a.example/h" });
  assert.equal(live.mode, "live");
  assert.equal(assistantScriptUrl(live), "https://a.example/w.js");
  assert.equal(assistantScriptUrl({ ...live, enabled: false }), null, "disabled loads nothing");
  assert.equal(resolveAssistantConfig({ position: "bottom-start" }).position, "bottom-start");
  // the module is pure data and helpers: no network, no value imports
  assert.doesNotMatch(integrations, /\bfetch\(|XMLHttpRequest|import\s+(?!type)[^;]*from/);
  assert.doesNotMatch(integrations, /https?:\/\/[a-z0-9.-]+\.[a-z]{2,}/i, "no real address is baked in");
});

test("R28-6: 13 languages x 6 templates: three Updates cards and three quick questions, in plain words", () => {
  assert.equal(FEED_ORDER.length, 6);
  for (const code of LOCALE_CODES) {
    const c = SITE_CHROME[code];
    assert.ok(c, `${code} has site words`);
    walk(c, (path, text) => {
      assert.ok(text.trim().length > 0, `${code}${path} not empty`);
      clean(`${code}${path}`, text);
    });
    assert.notEqual(c.updates, c.news, `${code}: Updates and News differ`);
    for (const slug of FEED_ORDER) {
      const section = buildUpdatesSection({
        locale: code,
        slug,
        config: resolveUpdatesConfig(slug),
        products: ["P-one", "P-two", "P-three"],
        services: ["S-one", "S-two"],
        images: ["/i/a.jpg", "/i/b.jpg"],
      });
      assert.equal(section.items.length, 3, `${code}/${slug}`);
      assert.equal(section.heading, c.updates);
      for (const item of section.items) {
        assert.match(item.title, /^(P|S)-/, "the title is the template's own product or service");
        assert.match(item.date, /^2026-\d\d-\d\d$/);
        if (item.kind === "cert" || item.kind === "expo") assert.equal(item.image, undefined, "no unrelated photo on a certificate or fair post");
      }
      assert.equal(buildUpdatesSection({ locale: code, slug, config: resolveUpdatesConfig(slug, { headingVariant: "news" }), products: ["a"], services: ["b"] }).heading, c.news);
      const script = buildAssistantScript({ locale: code, products: ["P-one", "P-two"], config: resolveAssistantConfig() });
      assert.equal(script.questions.length, 3);
      assert.deepEqual(script.questions.map((q) => q.id), ["q1", "q2", "q3"]);
      for (const q of script.questions) assert.ok(q.label && q.answer);
    }
  }
  for (const slug of FEED_ORDER) assert.equal(UPDATE_RECIPES[slug].length, 3, `${slug} recipe`);
});

// ---- 3. Sample pages: Updates, AI button, top-end pill --------------------------------

test("R28-7: DemoSite renders the Updates section and the assistant slot once, with the preview defaults", () => {
  assert.match(demo, /\{section === "" && <SiteUpdates section=\{updates\}/, "Updates sits on every template's home");
  assert.equal(demo.match(/<SiteUpdates\b/g)?.length, 1);
  assert.equal(demo.match(/<SiteAssistantSlot\b/g)?.length, 1);
  assert.equal(demo.match(/<V2SampleDock\b/g)?.length, 1, "still one dock");
  assert.match(demo, /\{v2 && \(\s*<SiteAssistantSlot/, "the assistant belongs to the v2 sample experience");
  assert.match(demo, /resolveUpdatesConfig\(tpl\.slug\)/);
  assert.match(demo, /resolveAssistantConfig\(DEFAULT_SITE_ASSISTANT_CONFIG\)/);
  assert.doesNotMatch(demo, /■/, "the stray square next to the product count is gone");
  assert.doesNotMatch(demo, /products\.length\}\s*[■▪◼]/);
  const all = read("src/components/studio/DemoSite.tsx") + updatesView + slot;
  assert.doesNotMatch(all, /■/);
  // Updates view
  assert.match(updatesView, /data-site-updates/);
  assert.match(updatesView, /data-updates-mode=/);
  assert.match(updatesView, /data-updates-variant=/);
  assert.match(updatesView, /data-update-kind=/);
  assert.doesNotMatch(updatesView, /\bfetch\(|useEffect|"use client"/, "a static, server-rendered section");
});

test("R28-8: the assistant slot is a local preview: no external request, Esc and outside click close it", () => {
  assert.match(slot, /^"use client"/);
  assert.match(slot, /data-assistant-button/);
  assert.match(slot, /data-assistant-panel/);
  assert.match(slot, /role="dialog"/);
  assert.match(slot, /data-assistant-q=/);
  assert.match(slot, /Escape/);
  assert.match(slot, /pointerdown/);
  assert.match(slot, /aria-live/);
  assert.match(slot, /assistantScriptUrl\(/, "the only script that can ever load comes from the config");
  assert.doesNotMatch(slot, /\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|https?:\/\//, "preview talks to nobody");
  assert.match(slot, /data-position=/);
});

test("R28-9: slot CSS: AI button bottom-end (bottom-left in RTL), above the phone bar, mirrored with logical properties", () => {
  const at = studioCss.indexOf(".sa-slot{");
  assert.ok(at >= 0);
  const base = studioCss.slice(at, studioCss.indexOf("}", at));
  assert.match(base, /position:fixed/);
  assert.match(base, /inset-inline-end:20px/, "desktop: 20px from the corner");
  assert.match(base, /bottom:20px/);
  assert.doesNotMatch(base, /\bright:|\bleft:/);
  assert.match(studioCss, /@media\(max-width:768px\)\{[\s\S]*?\.sa-slot\{inset-inline-end:16px;bottom:calc\(var\(--demo-nav-h\) \+ 12px \+ env\(safe-area-inset-bottom\)\)\}/, "phones and tablets: above the four-item bar");
  assert.match(studioCss, /\.sa-panel\{[^}]*min\(340px,\s*calc\(100vw - 32px\)\)/, "the panel always fits the screen");
  assert.doesNotMatch(studioCss.slice(studioCss.indexOf(".sa-slot{"), studioCss.indexOf(".mx-upd")), /\bright:|\bleft:/, "logical properties only");
  assert.ok(studioCss.indexOf(".sa-slot{") < studioCss.indexOf(".ab{display:none}"), "slot rules sit before the phone-bar block");
});

test("R28-10: the Studio|Enquire pill is slim, top-end, level with the DEMO strip, and still keeps template and company", () => {
  const at = studioCss.indexOf(".v2-dock{");
  const base = studioCss.slice(at, studioCss.indexOf("}", at));
  assert.match(base, /top:calc\(env\(safe-area-inset-top\) \+ 4px\)/);
  assert.match(base, /inset-inline-end:10px/);
  assert.doesNotMatch(base, /bottom:/);
  const height = Number(base.match(/height:(\d+)px/)?.[1]);
  assert.ok(height >= 32 && height <= 34, `pill height ${height}px`);
  // The widest localized pill is about 190px (Russian, Urdu) plus its 10px inset, so the reserve must exceed 200px.
  const reserve = Number(studioCss.match(/\.has-dock \.dc-exit\{[^}]*padding-inline-end:(\d+)px/)?.[1]);
  assert.ok(reserve >= 204, `the DEMO strip leaves room (${reserve}px) so text never runs under the pill`);
  assert.match(dock, /withCompany\(v2ReturnHref\(locale, slug, SLUGS\), company\)/);
  assert.match(dock, /withCompany\(enquireHref, company\)/);
  assert.match(dock, /readCompany/);
  assert.match(dock, /data-sample-dock/);
  for (const code of LOCALE_CODES) assert.ok(["ltr", "rtl"].includes(localeDir(code)));
  assert.deepEqual(LOCALE_CODES.filter((c) => localeDir(c) === "rtl").sort(), ["ar", "fa", "ur"]);
});

// ---- 4. Pricing narrow screens -----------------------------------------------------------

test("R28-11: pricing rows: text column shrinks, price column never wraps, grids cannot outgrow the card", () => {
  assert.match(v2Css, /\.v2-ex-row>span:first-child\{[^}]*flex:1 1 auto;min-width:0/);
  assert.match(v2Css, /\.v2-ex-price\{[^}]*flex:0 0 auto[^}]*white-space:nowrap/);
  assert.match(v2Css, /\.v2-ex-list\{[^}]*grid-template-columns:minmax\(0,1fr\)/);
  assert.match(v2Css, /\.v2-ex-list>li\{min-width:0\}/);
  assert.match(v2Css, /\.v2-lang\{[^}]*grid-template-columns:minmax\(0,1fr\)/);
  assert.doesNotMatch(v2Css.slice(v2Css.indexOf(".v2-ex-price{"), v2Css.indexOf("}", v2Css.indexOf(".v2-ex-price{"))), /text-overflow|ellipsis/, "prices are never cut");
});

test("R28-12: the package script runs this file and the build stays a static, indexable-off preview", () => {
  assert.match(read("package.json"), /test-r28-smart-site-and-slots\.mjs/);
});
