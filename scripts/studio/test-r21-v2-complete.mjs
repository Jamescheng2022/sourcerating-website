// R21: the whole Studio preview flow stays inside the v2 experience (no way back to the
// classic long pages), and the mid viewports (foldables / tablets, 600-1023px) have their own
// layout tier. Source-level checks plus the pure helpers; no browser.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { getDict } from "../../src/lib/studio/i18n.ts";
import { FEED_ORDER } from "../../src/lib/studio/catalog.ts";
import {
  V2_DESKTOP_MIN, V2_MID_MIN, V2_PHONE_MEDIA, V2_TALL_IMAGE_MEDIA, centreDelta, hashFor, legacyToV2Href,
  needsRecentre, parseV2Hash, v2Path, v2SamplePath, v2Tier,
} from "../../src/lib/studio/v2.ts";
import { LEGACY_STUB_MARKER, auditPreviewIsolation, classicLinks, isLegacyPage } from "./preview-isolation.mjs";

const root = new URL("../../", import.meta.url);
const read = (p) => readFileSync(new URL(p, root), "utf8").replace(/\r\n/g, "\n");
const css = read("src/app/studio/v2.css");
const V2_DIR = "src/components/studio/v2/";
const v2Sources = readdirSync(new URL(V2_DIR, root)).filter((f) => /\.(tsx|ts)$/.test(f)).map((f) => [f, read(V2_DIR + f)]);

const CLASSIC_ROUTE_FILES = [
  ["src/app/studio/[locale]/page.tsx", []],
  ["src/app/studio/[locale]/request/page.tsx", ["request"]],
  ["src/app/studio/[locale]/privacy/page.tsx", ["privacy"]],
  ["src/app/studio/[locale]/credits/page.tsx", ["credits"]],
  ["src/app/studio/[locale]/demo/[...path]/page.tsx", ["demo"]],
  ["src/app/studio/request/page.tsx", ["request"]],
  ["src/app/studio/privacy/page.tsx", ["privacy"]],
  ["src/app/studio/credits/page.tsx", ["credits"]],
  ["src/app/studio/demo/[...path]/page.tsx", ["demo"]],
];

test("R21-1: no v2 component links to a classic route", () => {
  for (const [name, src] of v2Sources) {
    assert.doesNotMatch(src, /\/request\b|\/privacy\b|\/credits\b|\/demo\//, `${name} mentions a classic route`);
    assert.doesNotMatch(src, /href=\{?["`]\/studio\/[a-z]{2}["`]/, `${name} links to the classic landing`);
  }
  const sample = read("src/app/studio/[locale]/v2/sample/[...path]/page.tsx");
  assert.match(sample, /<DemoSite[^>]*\bv2\b/);
  assert.match(sample, /robots: \{ index: false, follow: false \}/);
  const demo = read("src/components/studio/DemoSite.tsx");
  assert.match(demo, /v2SamplePath\(/);
  assert.match(demo, /forceV2=\{v2\}/);
  assert.match(read("src/components/studio/v2/V2Return.tsx"), /forceV2/);
});

test("R21-2: every view has a v2 hash and the hashes round-trip", () => {
  const targets = [
    { kind: "pricing" },
    { kind: "enquiry", slug: null },
    { kind: "enquiry", slug: "trading" },
    { kind: "info", page: "privacy" },
    { kind: "info", page: "credits" },
    { kind: "detail", slug: "construction-steel" },
    { kind: "menu", section: null },
    { kind: "menu", section: "ai-support" },
  ];
  for (const t of targets) assert.deepEqual(parseV2Hash(hashFor(t), FEED_ORDER), t, hashFor(t));
  assert.equal(hashFor({ kind: "pricing" }), "#pricing");
  assert.equal(hashFor({ kind: "enquiry", slug: null }), "#enquire");
  assert.equal(hashFor({ kind: "enquiry", slug: "trading" }), "#enquire-trading");
});

test("R21-3: legacy routes map to v2 targets", () => {
  const f = (rest, tpl) => legacyToV2Href("de", rest, FEED_ORDER, tpl);
  assert.equal(f([]), "/studio/de/v2");
  assert.equal(f(["request"]), "/studio/de/v2#enquire");
  assert.equal(f(["request"], "trading"), "/studio/de/v2#enquire-trading");
  assert.equal(f(["request"], "nope"), "/studio/de/v2#enquire");
  assert.equal(f(["privacy"]), "/studio/de/v2#privacy");
  assert.equal(f(["credits"]), "/studio/de/v2#credits");
  assert.equal(f(["demo", "trading"]), "/studio/de/v2/sample/trading");
  assert.equal(f(["demo", "trading", "products"]), "/studio/de/v2/sample/trading/products");
  assert.equal(f(["demo", "trading", "bogus"]), "/studio/de/v2/sample/trading");
  assert.equal(f(["demo", "unknown"]), "/studio/de/v2");
  assert.equal(v2SamplePath("en", "trading"), "/studio/en/v2/sample/trading");
  assert.equal(v2SamplePath("en", "trading", "contact"), "/studio/en/v2/sample/trading/contact");
  assert.equal(v2Path("ar"), "/studio/ar/v2");
});

test("R21-4: the v2-only preview gates every classic route and production stays untouched", () => {
  const mode = read("src/lib/studio/preview-mode.ts");
  assert.match(mode, /NEXT_PUBLIC_STUDIO_V2_ONLY === "1"/);
  for (const [file, rest] of CLASSIC_ROUTE_FILES) {
    const src = read(file);
    assert.match(src, /import \{ STUDIO_V2_ONLY \} from "@\/lib\/studio\/preview-mode"/, file);
    assert.match(src, /if \(STUDIO_V2_ONLY\) return <LegacyToV2 /, file);
    for (const r of rest) assert.match(src, new RegExp(`"${r}"`), `${file} hands over "${r}"`);
  }
  const stub = read("src/components/studio/LegacyToV2.tsx");
  assert.match(stub, /data-v2-redirect/);
  assert.match(stub, /window\.location\.replace\(legacyToV2Href\(/);
  assert.match(stub, /searchParams|URLSearchParams/);
  // The flag exists only in the preview build.
  assert.match(read("scripts/studio/build-worker.mjs"), /NEXT_PUBLIC_STUDIO_V2_ONLY: "1"/);
  for (const f of ["next.config.ts", "package.json", "vercel.json"]) {
    if (existsSync(new URL(f, root))) assert.doesNotMatch(read(f), /STUDIO_V2_ONLY/, `${f} must not set the flag`);
  }
  assert.equal(LEGACY_STUB_MARKER, "data-v2-redirect");
  // The old files stay in the repo.
  for (const f of ["src/components/studio/DemoSite.tsx", "src/components/studio/StudioPricing.tsx", "src/components/studio/StudioRequestForm.tsx", "src/components/studio/InfoPages.tsx"]) {
    assert.ok(existsSync(new URL(f, root)), `${f} is kept`);
  }
});

test("R21-5: the audit recognises classic pages and links; the v2-only mode is opt-in", () => {
  assert.equal(isLegacyPage("studio/en.html"), true);
  assert.equal(isLegacyPage("studio/en/request.html"), true);
  assert.equal(isLegacyPage("studio/en/demo/trading/products.html"), true);
  assert.equal(isLegacyPage("studio/privacy.html"), true);
  assert.equal(isLegacyPage("studio/en/v2.html"), false);
  assert.equal(isLegacyPage("studio/en/v2/sample/trading.html"), false);
  assert.deepEqual(classicLinks('<a href="/studio/en/v2#pricing">'), []);
  assert.equal(classicLinks('<a href="/studio/en/request?x=1">').length, 1);
  assert.equal(classicLinks('<a href="/studio/en/demo/trading">').length, 1);
  assert.equal(classicLinks('<a href="/studio/en#pricing">').length, 1);
  assert.equal(classicLinks('<a href="/studio/en">').length, 1);

  const dir = mkdtempSync(join(tmpdir(), "r21-"));
  try {
    const page = (body) => `<!doctype html><meta name="robots" content="noindex"><body>${body}</body>`;
    mkdirSync(join(dir, "studio", "en", "v2"), { recursive: true });
    writeFileSync(join(dir, "studio.html"), page(""));
    writeFileSync(join(dir, "studio", "en.html"), page('<div class="st-nav">classic</div>'));
    writeFileSync(join(dir, "studio", "en", "v2.html"), page('<a href="/studio/en/request">x</a>'));
    const base = auditPreviewIsolation(dir).filter((p) => p.startsWith("studio/"));
    assert.deepEqual(base, [], "generic exports may contain classic pages");
    const strict = auditPreviewIsolation(dir, { v2Only: true }).filter((p) => p.startsWith("studio/"));
    assert.ok(strict.some((p) => p.startsWith("studio/en.html") && /hand-over stub/.test(p)), strict.join("\n"));
    assert.ok(strict.some((p) => p.startsWith("studio/en.html") && /markup/.test(p)));
    assert.ok(strict.some((p) => p.startsWith("studio/en/v2.html") && /links to a classic page/.test(p)));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("R21-6: build and deploy verify the v2-only result", () => {
  const build = read("scripts/studio/build-worker.mjs");
  assert.match(build, /"v2", "sample"/);
  assert.match(build, /trading\.html/);
  assert.match(build, /v2Only: true/);
  const deploy = read("scripts/studio/deploy-pages.mjs");
  assert.match(deploy, /meta\.v2Only/);
  assert.match(deploy, /LEGACY_STUB_MARKER/);
  assert.match(deploy, /\/studio\/en\/v2\/sample\/trading/);
  assert.match(deploy, /PROJECT = "sr-studio-preview"/);
});

test("R21-7: pricing, enquiry and info are v2 views that stay in the sheet system", () => {
  const exp = read(V2_DIR + "V2Experience.tsx");
  for (const [id, cls] of [["pricing", "v2-view"], ["enquiry", "v2-view"], ["info", "v2-view-wide"]]) {
    assert.match(exp, new RegExp(`labelledBy="v2-${id}-title"[^>]*className="[^"]*${cls}`), `${id} sheet`);
  }
  assert.match(read(V2_DIR + "V2Enquiry.tsx"), /enquiryMailto\(/);
  assert.match(read("src/lib/studio/v2.ts"), /`mailto:/);
  assert.match(read(V2_DIR + "V2Pricing.tsx"), /useStudioMarket/);
  assert.match(read(V2_DIR + "V2Info.tsx"), /PrivacyBody/);
  assert.match(read(V2_DIR + "V2Info.tsx"), /CreditsBody/);
  // The privacy copy no longer promises things that are not live.
  const en = getDict("en");
  for (const key of Object.keys(en)) {
    if (typeof en[key] !== "string" || !/^(priv|pv)/i.test(key)) continue;
    assert.doesNotMatch(en[key], /being provisioned|before production launch|request form/i, key);
  }
});

test("R21-7b: a sheet replaced by another one never closes its replacement", () => {
  const sheet = read(V2_DIR + "V2Sheet.tsx");
  assert.match(sheet, /const openRef = useRef\(open\)/);
  assert.match(sheet, /openRef\.current = open;/);
  assert.match(sheet, /if \(openRef\.current\) onClose\(\)/, "the close event of a programmatic close is ignored");
  assert.doesNotMatch(sheet, /onClose=\{onClose\}/);
});

test("R21-8: three viewport tiers share the constants in v2.ts and v2.css", () => {
  assert.equal(V2_MID_MIN, 600);
  assert.equal(V2_DESKTOP_MIN, 1024);
  for (const [w, tier] of [[320, "phone"], [599, "phone"], [600, "mid"], [673, "mid"], [744, "mid"], [820, "mid"], [1023, "mid"], [1024, "desktop"], [1440, "desktop"]]) {
    assert.equal(v2Tier(w), tier, `${w}px`);
  }
  assert.equal(V2_PHONE_MEDIA, "(max-width: 599px)");
  assert.equal(V2_TALL_IMAGE_MEDIA, "(max-width: 599px), (max-width: 1023px) and (orientation: portrait)");
  assert.match(css, /@media\(max-width:599px\)/);
  assert.match(css, /@media\(min-width:600px\)\{/);
  assert.match(css, /@media\(min-width:1024px\)\{/);
  assert.doesNotMatch(css, /min-width:769px|min-width:900px|max-width:768px/, "no leftover pre-tier breakpoints");
});

test("R21-9: foldable / tablet widths: bottom bar kept, no desktop-only chrome, balanced columns", () => {
  const mid = css.slice(css.indexOf("@media(min-width:600px){"), css.indexOf("@media(min-width:600px) and (orientation:landscape)"));
  const desktop = css.slice(css.indexOf("@media(min-width:1024px){"), css.indexOf("@media(max-height:500px)"));
  assert.match(mid, /--w:clamp\(340px,54vw,520px\)/, "card width grows with the screen but is capped");
  assert.doesNotMatch(mid, /\.v2-bar\{display:none\}/, "the bottom bar stays through the mid tier");
  assert.match(mid, /\.v2-bar ul\{max-width:560px\}/, "and does not stretch across a tablet");
  assert.match(desktop, /\.v2-bar\{display:none\}/, "the bottom bar hides only on desktop");
  assert.match(desktop, /\.v2-top-actions\{display:flex\}/, "top actions replace it only on desktop");
  assert.match(desktop, /\.v2-nav\{display:grid/, "arrows only on desktop");
  assert.doesNotMatch(mid, /\.v2-top-actions\{display:flex\}|\.v2-nav\{display:grid/);
  assert.match(mid, /\.v2-detail\{width:min\(920px,94vw\)/, "detail is a centred dialog, not a full-width page");
  assert.match(css, /@media\(min-width:860px\)\{\s*\.v2-dt\{grid-template-columns:minmax\(0,\.9fr\) minmax\(0,1\.1fr\)/, "two columns only once there is room");
  assert.match(css, /@media\(min-width:600px\) and \(orientation:landscape\)\{\s*\.v2-media img\{aspect-ratio:960\/427\}/);
  assert.match(css, /@media\(max-height:500px\) and \(orientation:landscape\)/, "short landscape");
  // Phones keep the bar and sheets as before; the bar shows below 1024 and the actions never both show.
  assert.match(css, /\.v2-top-actions\{display:none;/);
  assert.match(css, /\.v2-bar\{position:fixed;inset-inline:0;bottom:0/);
  // Logical properties only: the mid tier mirrors for RTL.
  assert.doesNotMatch(mid + desktop, /margin-left|margin-right|padding-left|padding-right|\bleft:|\bright:/);
});

test("R21-10: the deck re-centres across fold / unfold and rotation", () => {
  assert.equal(needsRecentre(0, 600), false, "the first measurement is not a change");
  assert.equal(needsRecentre(600, 600.4), false);
  assert.equal(needsRecentre(412, 820), true);
  assert.equal(needsRecentre(820, 412), true);
  assert.equal(centreDelta(100, 200, 0, 400), 0, "already centred");
  assert.equal(centreDelta(300, 200, 0, 400), 200, "a card on the right moves content left");
  assert.equal(centreDelta(-100, 200, 0, 400), -200);
  const deck = read(V2_DIR + "useDeck.ts");
  assert.match(deck, /addEventListener\("resize", onResize\)/);
  assert.match(deck, /addEventListener\("orientationchange", onResize\)/);
  assert.match(deck, /removeEventListener\("resize", onResize\)/);
  assert.match(deck, /removeEventListener\("orientationchange", onResize\)/);
  assert.match(deck, /needsRecentre\(width, now\)/);
  assert.match(deck, /holdRef\.current = keep/, "the active card is held while the layout settles");
  assert.match(deck, /holdRef\.current \?\? activeWhileScrolling/, "and wins over a stale scroll measurement");
  assert.match(deck, /RESIZE_HOLD_MS/);
  assert.match(deck, /window\.clearTimeout\(holdTimer\)/);
  assert.match(css, /scroll-snap-stop:always/);
});
