// Regression tests for round 29, the P0 hardening of the six sample sites:
//  1. the Contact page keeps its side padding and carries a local, send-nothing enquiry form,
//  2. specifications and standards are shown in all 13 languages,
//  3. no site-builder placeholders or sales talk are left inside a sample company's pages,
//  4. right-to-left: mirrored arrows, joined Arabic-script fonts, unclipped titles, isolated designations,
//  5. the precast sample: header in the page flow, no duplicated menu or service lists.
// Source-level checks plus the pure helpers; the live visual check is in the release run.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { LOCALE_CODES, getDict } from "../../src/lib/studio/i18n.ts";
import { getDemoContent } from "../../src/lib/studio/demo-i18n.ts";
import { getDemoNote } from "../../src/lib/studio/demo-notes.ts";
import { DEMO_SPECS } from "../../src/lib/studio/demo-specs.ts";
import { CONTACT_COPY, EXAMPLE_EMAIL } from "../../src/lib/studio/demo-contact-i18n.ts";
import { SITE_CHROME } from "../../src/lib/studio/site-integrations-i18n.ts";
import { splitTechnical } from "../../src/lib/studio/bidi.ts";
import { FEED_ORDER } from "../../src/lib/studio/catalog.ts";
import { ZH_TAGLINE_PHRASES, taglinePhrases } from "../../src/lib/studio/tagline-breaks.ts";

const read = (p) => readFileSync(new URL(`../../${p}`, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const demo = read("src/components/studio/DemoSite.tsx");
const form = read("src/components/studio/DemoContactForm.tsx");
const tool = read("src/components/studio/DemoTool.tsx");
const css = read("src/app/studio/studio.css");

const block = (start, end) => {
  const a = demo.indexOf(start);
  const b = demo.indexOf(end, a);
  assert.ok(a >= 0 && b > a, `block ${start}`);
  return demo.slice(a, b);
};
const contactPage = () => block('{section === "contact" && (', '{section === "" && <SiteUpdates');
const listPage = () => block('{(section === "products" || section === "services") && (', '{section === "contact" && (');

// ---- 1. Contact page ------------------------------------------------------------------

test("R29-1: the Contact page only sets block padding, so the side padding of the container stays", () => {
  assert.doesNotMatch(demo, /padding: "36px 0 48px"/);
  assert.match(contactPage(), /paddingBlock: "36px 48px"/);
  assert.match(css, /\.mx-wrap\{padding-inline:16px\}/);
});

test("R29-2: every sample has the enquiry form with the company's products and services", () => {
  const page = contactPage();
  assert.match(page, /<DemoContactForm\b/);
  assert.match(page, /options: content\.products/);
  assert.match(page, /options: content\.services/);
  assert.doesNotMatch(page, /mode === "(swiss|obsidian|euro|nippon|heavy)"/, "the form is not limited to some styles");
  assert.doesNotMatch(page, /enquireHref|mailto:|tel:/);
  for (const field of ["name", "company", "email", "specs"]) assert.ok(form.includes(field), field);
  assert.match(form, /const REQUIRED: Field\[\] = \["name", "company", "email", "specs"\]/);
  assert.match(form, /<select value=\{values\.interest\}/);
});

test("R29-3: the form sends and stores nothing", () => {
  assert.match(form, /event\.preventDefault\(\)/);
  assert.match(form, /method="dialog"/, "no navigation even before the script loads");
  assert.doesNotMatch(form, /\baction=|formAction|fetch\(|XMLHttpRequest|sendBeacon|WebSocket|localStorage|sessionStorage|document\.cookie|window\.location/);
  assert.match(form, /copy\.successTitle/);
  assert.match(form, /copy\.reset/);
});

test("R29-4: form words exist in all 13 languages and the contact details are plainly fictional", () => {
  const keys = Object.keys(CONTACT_COPY.en);
  for (const locale of LOCALE_CODES) {
    for (const key of keys) assert.ok(CONTACT_COPY[locale][key]?.trim(), `${locale}.${key}`);
    if (locale !== "en") assert.notEqual(CONTACT_COPY[locale].successBody, CONTACT_COPY.en.successBody, locale);
  }
  assert.match(EXAMPLE_EMAIL, /@[a-z-]+\.invalid$/);
  const sources = form + contactPage() + read("src/lib/studio/demo-contact-i18n.ts");
  assert.doesNotMatch(sources, /sourcerating|an-thai|gmail|newmeda/i);
});

// ---- 2. Specifications in every language ----------------------------------------------

test("R29-5: the specification table is rendered for every language on home, products and services", () => {
  assert.doesNotMatch(demo, /locale === "en"/);
  assert.match(demo, /getDemoSpecs\(locale\)/);
  assert.equal((demo.match(/\{specTable\}/g) ?? []).length, 2, "home plus the products/services page");
  assert.match(listPage(), /\{specTable\}/);
});

test("R29-6: all 13 languages have complete, translated rows for all six samples", () => {
  const allowed = new Set(["ISO", "IEC", "ASTM", "EN", "GB", "CE", "CNC", "FOB", "CIF", "Incoterms", "kN"]);
  for (const locale of LOCALE_CODES) {
    const specs = DEMO_SPECS[locale];
    assert.ok(specs.title.trim(), locale);
    for (const slug of FEED_ORDER) {
      const rows = specs.rows[slug];
      assert.equal(rows.length, DEMO_SPECS.en.rows[slug].length, `${locale} ${slug}`);
      for (const [label, value] of rows) assert.ok(label.trim() && value.trim(), `${locale} ${slug}`);
      if (locale !== "en") assert.notDeepEqual(rows, DEMO_SPECS.en.rows[slug], `${locale} ${slug}`);
    }
    const all = JSON.stringify(specs.rows);
    for (const term of ["ISO/IEC 17025", "EN 10204 3.1", "ASTM", "CE ", "Incoterms 2020", "kN/m²"]) assert.ok(all.includes(term.trim()), `${locale} ${term}`);
    if (["zh", "ar", "fa", "ru", "th", "ur"].includes(locale)) {
      for (const word of JSON.stringify(Object.values(specs.rows).map((rows) => rows.flat())).match(/[A-Za-z]{2,}/g) ?? []) {
        assert.ok(allowed.has(word), `${locale} residual English: ${word}`);
      }
    }
  }
});

// ---- 3. No placeholders or sales talk inside the sample company -----------------------

test("R29-7: the site-builder placeholders and Studio pitch are gone from all sample copy", () => {
  const banned = /您的规格与文件将发布在这里|你的电话邮箱将显示在这里|您的电话、邮箱和询价表单|免费获取网站预览|your own site|appear here|published here|free website preview|team's phone/i;
  for (const locale of LOCALE_CODES) {
    const dict = getDict(locale);
    assert.equal(dict.dGetPreview, undefined, `${locale} has no preview pitch`);
    const copy = [dict.dContactBody, dict.dSpecNote, dict.dDemoNote];
    for (const slug of FEED_ORDER) copy.push(JSON.stringify(getDemoContent(locale, slug)), getDemoNote(locale, slug));
    copy.push(JSON.stringify(SITE_CHROME[locale]), JSON.stringify(CONTACT_COPY[locale]), JSON.stringify(DEMO_SPECS[locale]));
    assert.doesNotMatch(copy.join("\n"), banned, locale);
  }
  assert.doesNotMatch(demo, /dGetPreview/);
  assert.match(demo, /dc-badge">\{dict\.demoWord\}</, "the honest sample notice stays");
});

// ---- 4. Right-to-left ------------------------------------------------------------------

test("R29-8: every arrow on a sample follows the reading direction", () => {
  const arrows = demo.match(/<Arrow(Right|UpRight)\b[^>]*>/g) ?? [];
  assert.ok(arrows.length >= 10);
  for (const arrow of arrows) assert.match(arrow, /mx-arrow/, arrow);
  assert.doesNotMatch(demo, /→/);
  assert.match(css, /\.ws-page\[dir="rtl"\] \.mx-arrow\{transform:scaleX\(-1\)\}/);
});

test("R29-9: Arabic-script samples use a joined sans stack, never monospace or a fallback serif", () => {
  const rule = css.match(/\.ws-page\[dir="rtl"\]\.mx,\n\.ws-page\[dir="rtl"\]\.mx :is\(([^)]*)\)\{([^}]*)\}/);
  assert.ok(rule, "RTL font rule");
  for (const target of [".mx-kick", ".mx-huge", ".mx-hud-num", ".mx-heavy-strip", "h1", "p", "a", "select", "dd"]) assert.ok(rule[1].split(",").includes(target), target);
  assert.match(rule[2], /'IBM Plex Sans Arabic','Noto Kufi Arabic'/);
  assert.match(rule[2], /letter-spacing:0/);
  assert.doesNotMatch(rule[2], /monospace|Georgia|Times|,serif/);
  assert.doesNotMatch(demo, /fontFamily/, "no inline font can override the RTL stack");
});

test("R29-10: the gradient title keeps room for Arabic descenders", () => {
  assert.match(css, /\.ws-page\[dir="rtl"\] \.mx-obs-title \.mx-huge\{line-height:1\.4;padding-bottom:\.18em\}/);
  assert.match(css, /\.ws-page\[dir="rtl"\] \.mx-huge\{line-height:1\.3\}/);
});

test("R29-11: designations are isolated left-to-right, and the text itself is unchanged", () => {
  const ltr = (text) => splitTechnical(text).filter((p) => p.ltr).map((p) => p.text);
  assert.deepEqual(ltr("20'GP"), ["20'GP"]);
  assert.deepEqual(ltr("40'HC"), ["40'HC"]);
  assert.deepEqual(ltr("مقطع HEB 300."), ["HEB 300"]);
  assert.deepEqual(ltr("وثائق EN 10204 3.1"), ["EN 10204 3.1"]);
  assert.deepEqual(ltr("شهادة ISO 9001، وغيرها"), ["ISO 9001"]);
  assert.deepEqual(ltr("بوحدة kN/m²"), ["kN/m²"]);
  assert.deepEqual(ltr("عرض FOB / CIF (Incoterms 2020)"), ["FOB / CIF", "Incoterms 2020"]);
  for (const locale of LOCALE_CODES) {
    for (const text of Object.values(DEMO_SPECS[locale].rows).flat(2)) {
      assert.equal(splitTechnical(text).map((p) => p.text).join(""), text);
    }
  }
  assert.match(demo, /<Bidi text=\{k\} \/><\/dt><dd><Bidi text=\{v\} \/>/);
  assert.match(tool, /<L>20&apos;GP<\/L>/);
  assert.match(tool, /<L>40&apos;HC<\/L>/);
  assert.doesNotMatch(tool, /`\$\{ext\.wContainers\} · (20|40)'/);
});

// ---- 5. Precast sample ------------------------------------------------------------------

test("R29-12: the precast header is in the page flow and cannot cover a heading", () => {
  const pill = css.match(/\.mx-pill\{([^}]*)\}/)[1];
  assert.match(pill, /position:relative/);
  assert.doesNotMatch(pill, /position:(absolute|fixed|sticky)|\btop:/);
});

test("R29-13: one menu with Contact, and no service list shown twice", () => {
  assert.doesNotMatch(demo, /mx-seg/);
  assert.doesNotMatch(css, /mx-seg/);
  assert.match(demo, /\[dict\.dContact, `\$\{base\}\/contact`, "contact"\]/);
  assert.doesNotMatch(listPage(), /content\.services/, "the listing is the only list of services");
  assert.match(demo, /href=\{`\$\{base\}\/contact`\} className="mx-glass-cta">\{dict\.dGetQuote\}/);
});

// ---- Batch 2: text over photos, short last lines, compliant sample images --------------

const lum = ([r, g, b]) => {
  const c = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * c(r) + 0.7152 * c(g) + 0.0722 * c(b);
};
const contrast = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
// A backing colour of the given opacity over a pure white photo: the worst case for light text.
const overWhite = (rgb, alpha) => rgb.map((v) => v * alpha + 255 * (1 - alpha));

test("R29-14: every hero text backing stays readable over a pure white photo", () => {
  const white = [255, 255, 255];
  const euro = css.match(/\.mx-euro-title\{background:#0a2239([0-9a-f]{2})\}/);
  assert.ok(euro, "trading hero backing");
  assert.ok(contrast(white, overWhite([10, 34, 57], parseInt(euro[1], 16) / 255)) >= 4.5);
  const heavy = [...css.matchAll(/\.mx-heavy-title\{[^}]*rgb\(0 0 0\/(\.\d+)\)/g)];
  assert.equal(heavy.length, 2, "steel hero backing, wide and phone");
  for (const [, a] of heavy) {
    assert.ok(contrast(white, overWhite([0, 0, 0], +a)) >= 4.5);
    assert.ok(contrast([245, 179, 1], overWhite([0, 0, 0], +a)) >= 4.5);
  }
  const swiss = css.match(/\.mx-swiss-title\{[^}]*rgb\(10 10 10\/(\.\d+)\)/);
  assert.ok(swiss && contrast(white, overWhite([10, 10, 10], +swiss[1])) >= 4.5, "testing hero backing");
  // The orange label is small text, so it sits on a solid chip and not on the photo.
  assert.match(css, /\.mx-swiss-title \.mx-kick\{display:inline-block;background:#141414;/);
  assert.ok(contrast([255, 77, 0], [20, 20, 20]) >= 4.5);
  const hud = css.match(/\.mx-obs-title\{[^}]*rgb\(5 7 10\/(\.\d+)\)/);
  assert.ok(hud, "equipment hero backing");
  for (const ink of [[56, 189, 248], [159, 180, 196]]) assert.ok(contrast(ink, overWhite([5, 7, 10], +hud[1])) >= 4.5);
});

test("R29-15: sample headings and notices are balanced, so no line ends on a stray character", () => {
  assert.match(css, /\.mx :is\(h1,h2,h3,\.mx-kick,\.mx-upd-line\)\{text-wrap:balance\}/);
  assert.match(demo, /textWrap: "balance" \}\}>\{dict\.dContactBody\}/, "contact intro is balanced");
});

test("R29-16: no sample page image is AI-generated, and every one exists", () => {
  const core = read("src/lib/studio/core.ts");
  const fromDemo = [...demo.matchAll(/[\x60"](\$\{P\}|\/images)(\/[\w./-]+\.(?:jpg|png|webp))[\x60"]/g)].map(([, root, rest]) => (root === "/images" ? "/images" : "/assets/photography") + rest);
  const fromCore = [...core.matchAll(/image: "([^"]+)"/g)].map((m) => m[1]);
  assert.equal(fromCore.length, 6);
  const all = [...new Set([...fromDemo, ...fromCore])];
  assert.ok(all.length >= 20, "found " + all.length + " sample images");
  for (const src of all) {
    const bytes = readFileSync(new URL("../../public" + src, import.meta.url)).toString("latin1");
    assert.doesNotMatch(bytes, /trainedAlgorithmicMedia|c2pa/i, src + " carries an AI or content-credential manifest");
  }
});

test("R29-17: each Chinese tagline wraps between phrases and still reads the same", () => {
  for (const slug of FEED_ORDER) {
    const text = getDemoContent("zh", slug).tagline;
    assert.equal(ZH_TAGLINE_PHRASES[slug].join(""), text, slug);
    assert.ok(taglinePhrases("zh", slug, text).length > 1, slug);
    assert.deepEqual(taglinePhrases("en", slug, "x"), ["x"]);
  }
  assert.equal([...demo.matchAll(/>\{tagline\}<\/h1>/g)].length, 6);
  assert.match(css, /\.mx h1:has\(>wbr\)\{word-break:keep-all\}/);
});
