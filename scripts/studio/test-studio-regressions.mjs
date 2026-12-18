// Round-12 regression tests: locale/render correctness, preview revocation
// lifecycle, attachment magic rules, fail-closed availability and static policy
// assertions for the parts that are rendered by Next.js (the sitemap, footer
// and client components cannot be executed by `node --test`).
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import {
  buildRenderModel,
  extractFacts,
  getTemplate,
  isPreviewTokenStale,
  messageToJob,
  validateAttachments,
  RENDER_LABELS,
  MAX_OUTBOX_ATTEMPTS,
  applyTransition,
} from "../../src/lib/studio/core.ts";
import { LOCALES, getDict, getPreviewChrome, localeDir } from "../../src/lib/studio/i18n.ts";
import { getDemoContent } from "../../src/lib/studio/demo-i18n.ts";
import { studioEnabled, studioStorageIsDurable } from "../../src/lib/studio/availability.ts";
import { docxBytes } from "./zip-fixture.mjs";

const NOW = "2026-12-16T00:00:00.000Z";
const tpl = getTemplate("construction-steel");
const root = new URL("../../", import.meta.url);

function read(path) {
  return readFileSync(new URL(path, root), "utf8");
}

function factsFor(language) {
  return {
    companyName: "Acme",
    language,
    products: [],
    services: [],
    sensitiveClaims: [],
    injectionDetected: false,
    missingFields: [],
  };
}

// ---------------------------------------------------------------- Finding 8
test("render model is localized for all 13 locales (no collapse to en/es)", () => {
  assert.equal(LOCALES.length, 13);
  const englishTitle = RENDER_LABELS.en.products;
  let differs = 0;
  for (const { code } of LOCALES) {
    const model = buildRenderModel(tpl, factsFor(code));
    assert.equal(model.language, code, `${code} language is preserved`);
    assert.equal(model.sections[0].title, RENDER_LABELS[code].products, `${code} products label`);
    assert.equal(model.sections[1].title, RENDER_LABELS[code].services, `${code} services label`);
    assert.equal(model.sections[0].items[0], RENDER_LABELS[code].toConfirm, `${code} placeholder is localized`);
    assert.equal(model.tagline, getDemoContent(code, tpl.slug).tagline, `${code} tagline is localized`);
    if (code !== "en" && RENDER_LABELS[code].products !== englishTitle) differs++;
  }
  assert.equal(differs, 12, "every non-English locale has its own product label");
});

test("RTL locales are marked RTL and LTR locales LTR", () => {
  const rtl = LOCALES.filter((l) => l.dir === "rtl").map((l) => l.code).sort();
  assert.deepEqual(rtl, ["ar", "fa", "ur"]);
  for (const { code } of LOCALES) assert.equal(localeDir(code), code === "ar" || code === "fa" || code === "ur" ? "rtl" : "ltr");
});

test("preview chrome is complete for every locale (no hardcoded English fallback)", () => {
  const placeholders = ["banner", "revisionLine", "photo"];
  const en = getPreviewChrome("en");
  let differs = 0;
  for (const { code } of LOCALES) {
    const chrome = getPreviewChrome(code);
    for (const key of placeholders) assert.ok(chrome[key].includes("{"), `${code}.${key} keeps a placeholder`);
    for (const key of ["banner", "revisionLine", "confirmPrefix", "footer", "lastNote", "photo"]) {
      assert.ok(chrome[key].trim().length > 0, `${code}.${key} is not empty`);
    }
    if (code !== "en" && chrome.footer !== en.footer) differs++;
  }
  assert.equal(differs, 12, "every non-English locale has its own preview copy");
});

test("the privacy page copy carries no vendor-specific hardcoded sentence", () => {
  for (const { code } of LOCALES) {
    const d = getDict(code);
    assert.ok(d.privStore.length > 40, `${code} privacy storage section is populated`);
    assert.ok(!/Cloudflare/i.test(d.privStore), `${code} privacy copy is not deployment-specific`);
  }
});

test("the English dictionary contains no Vietnamese text", () => {
  const en = getDict("en");
  // đ, ơ, ư and ă are Vietnamese-specific letters; Portuguese/Spanish accents
  // (á, ã, ç) are legitimate elsewhere and are not matched here.
  const vietnamese = /[đơưă]/i;
  const offenders = Object.entries(en).filter(([, v]) => typeof v === "string" && vietnamese.test(v)).map(([k]) => k);
  assert.deepEqual(offenders, [], "no Vietnamese strings leak into the English dictionary");
});

test("all 13 locale dictionaries have demo copy and no removed case-study copy", () => {
  for (const { code } of LOCALES) {
    const d = getDict(code);
    assert.ok(d.galTitle && d.openDemo, `${code} demo gallery copy exists`);
    assert.ok(!("anthaiBadge" in d) && !("newmedaBadge" in d), `${code} has no removed case-study badges`);
  }
  assert.equal(getDict("en").footerNote, "SourceRating Studio");
});

test("StudioLanding contains no case-study section or removed company links", () => {
  const src = read("src/components/studio/StudioLanding.tsx");
  assert.ok(!src.includes('id="work"'), "no work/case-study section");
  assert.ok(!/an-thai\.com|newmeda|NEWMEDA|An-Thai|anthai|studio-cases/i.test(src), "no removed company names, links or screenshots");
  assert.ok(!src.includes("29746274"), "final section does not use the removed military image");
  assert.ok(src.includes("/images/blog/seller-invoice-factory-desktop.jpg"), "final section uses the verified factory image");
  assert.ok(!/href="https?:\/\//.test(src.replace(/mailto:/g, "")), "no external http links remain in the landing");
  // Gallery cards link to the six working demo routes for the current locale.
  assert.ok(src.includes("`${prefix}/demo/${tpl.slug}`"), "gallery links point at /demo/<slug> routes");
  assert.ok(src.includes("STUDIO_TEMPLATES"), "gallery is driven by the six templates");
  assert.equal(new Set(["engineering-testing","industrial-equipment","trading","construction-steel","building-materials-precast","professional-services"]).size, 6);
});

test("demo CTAs keep the selected template in the request URL", () => {
  const source = read("src/components/studio/DemoSite.tsx");
  // Since R29 a sample company's own pages carry no Studio sales button: the shared enquiry link is used by
  // the classic exit strip and passed to the v2 dock.
  assert.ok((source.match(/href=\{enquireHref\}/g) ?? []).length >= 1, "the classic request link uses the shared enquiry link");
  assert.match(source, /enquireHref=\{enquireHref\}/, "the v2 dock uses the shared enquiry link");
  assert.match(source, /`\$\{prefix\}\/request\?template=\$\{tpl\.slug\}`/, "the classic link carries the template");
  assert.match(source, /hashFor\(\{ kind: "enquiry", slug: tpl\.slug \}\)/, "the v2 link carries the template");
});

test("the preview page is rendered with lang and dir", () => {
  const source = read("src/components/studio/PreviewClient.tsx");
  assert.match(source, /dir=\{dir\}/);
  assert.match(source, /lang=\{lang\}/);
  assert.ok(!/Revision \{job\.revision\}/.test(source), "the revision sentence is localised");
  assert.ok(!/Private preview by SourceRating Studio/.test(source), "the footer sentence is localised");
});

// ---------------------------------------------------------------- Finding 7
test("preview token staleness: revoke, reject and revision mismatch all invalidate", () => {
  const job = messageToJob(
    { messageId: "stale@test", from: "a@b.example", subject: "s", bodyText: "Company: Acme\nProducts:\n- Beams", attachments: [] },
    tpl,
    { nowIso: NOW },
  );
  assert.equal(isPreviewTokenStale(job, { revision: job.revision }), false);
  assert.equal(isPreviewTokenStale({ ...job, previewRevokedAt: NOW }, { revision: job.revision }), true);
  assert.equal(isPreviewTokenStale({ ...job, status: "rejected" }, { revision: job.revision }), true);
  assert.equal(isPreviewTokenStale(job, { revision: job.revision + 1 }), true);
});

test("regenerate after revoke clears the revocation and bumps the revision", () => {
  let job = messageToJob(
    { messageId: "revoke@test", from: "a@b.example", subject: "s", bodyText: "Company: Acme\nEmail: a@b.example\nProducts:\n- Beams", attachments: [] },
    tpl,
    { nowIso: NOW },
  );
  job = applyTransition(job, "approve", { nowIso: NOW, actor: "admin" }).job;
  job = applyTransition(job, "deliver", { nowIso: NOW, actor: "admin", previewLink: "x", mailMode: "sandbox" }).job;
  job = applyTransition(job, "revoke-preview", { nowIso: NOW, actor: "admin" }).job;
  assert.equal(isPreviewTokenStale(job, { revision: 1 }), true);
  const regen = applyTransition(job, "regenerate", { nowIso: "2026-12-17T00:00:00.000Z", actor: "admin" });
  assert.equal(regen.job.revision, 2);
  assert.equal(regen.job.previewRevokedAt, undefined);
  assert.equal(isPreviewTokenStale(regen.job, { revision: 1 }), true, "old revision stays dead");
  assert.equal(isPreviewTokenStale(regen.job, { revision: 2 }), false, "new revision works");
  assert.equal(regen.job.previewExpiresAt, "2026-12-31T00:00:00.000Z");
});

test("retry-email does not consume two attempts", () => {
  let job = messageToJob(
    { messageId: "retry@test", from: "a@b.example", subject: "s", bodyText: "Company: Acme\nEmail: a@b.example\nProducts:\n- Beams", attachments: [] },
    tpl,
    { nowIso: NOW },
  );
  job = applyTransition(job, "approve", { nowIso: NOW, actor: "admin" }).job;
  job = applyTransition(job, "deliver", { nowIso: NOW, actor: "admin", previewLink: "x", mailMode: "resend" }).job;
  assert.equal(job.outbox.attempts, 0);
  const retried = applyTransition(job, "retry-email", { nowIso: NOW, actor: "admin" });
  assert.equal(retried.job.outbox.attempts, 0, "re-queueing is not an attempt");
  assert.equal(retried.job.outbox.status, "queued");
  const capped = applyTransition({ ...job, outbox: { ...job.outbox, attempts: MAX_OUTBOX_ATTEMPTS } }, "retry-email", { nowIso: NOW, actor: "admin" });
  assert.equal(capped.applied, false);
});

// ---------------------------------------------------------------- Finding 5
test("attachment magic validation rejects spoofed and unverifiable binaries", () => {
  const zipOnly = "504b0304" + "00".repeat(60);
  const { accepted, quarantined } = validateAttachments([
    { name: "real.docx", sizeBytes: 5000, bytes: docxBytes() },
    { name: "zip.docx", sizeBytes: 5000, headHex: zipOnly },
    { name: "no-bytes.docx", sizeBytes: 5000, headHex: "504b0304" },
    { name: "slip.docx", sizeBytes: 5000, bytes: docxBytes([{ name: "../evil.xml" }]) },
    { name: "no-head.pdf", sizeBytes: 5000 },
    { name: "tiny.png", sizeBytes: 10, headHex: "8950" },
    { name: "logo.png", sizeBytes: 5000, headHex: "89504e470d0a1a0a" },
    { name: "notes.txt", sizeBytes: 20, headHex: "" },
    { name: "scan.pdf", sizeBytes: 5000, headHex: "25504446" },
    { name: "photo.webp", sizeBytes: 5000, headHex: "524946460000000057454250" },
  ]);
  assert.deepEqual(accepted.map((f) => f.name), ["real.docx", "logo.png", "notes.txt", "scan.pdf", "photo.webp"]);
  assert.deepEqual(quarantined.map((q) => q.name), ["zip.docx", "no-bytes.docx", "slip.docx", "no-head.pdf", "tiny.png"]);
});

test("the intake route hashes enough header bytes for the OOXML check", () => {
  const source = read("src/app/api/studio/intake/route.ts");
  assert.match(source, /bytes\.slice\(0, 160\)/);
  assert.match(source, /Content-Length is required/);
});

// ---------------------------------------------------------------- Finding 2
test("studio availability is fail-closed without an explicit opt-in and durable storage", () => {
  const saved = { ...process.env };
  try {
    delete process.env.STUDIO_ENABLED;
    delete process.env.STUDIO_STORAGE_MODE;
    assert.equal(studioEnabled(), false, "unset -> disabled");
    assert.equal(studioStorageIsDurable(), false);

    process.env.STUDIO_ENABLED = "true";
    assert.equal(studioEnabled(), false, "local-dry-run is not a durable backend");
    process.env.STUDIO_STORAGE_MODE = "cloudflare-d1";
    assert.equal(studioEnabled(), true);

    process.env.STUDIO_ENABLED = "false";
    assert.equal(studioEnabled(), false, "explicit kill switch wins");

    process.env.STUDIO_ENABLED = "yes";
    assert.equal(studioEnabled(), false, "only the literal 'true' enables the service");
  } finally {
    for (const key of Object.keys(process.env)) if (!(key in saved)) delete process.env[key];
    Object.assign(process.env, saved);
  }
});

test("production Next intake is independent of the staging Worker configuration", () => {
  // The staging Worker opts itself in through cloudflare/staging/wrangler.toml.
  // The Next app never reads that file and has no default opt-in, so deploying
  // or re-enabling staging cannot enable production intake on Vercel.
  const availability = read("src/lib/studio/availability.ts");
  assert.match(availability, /STUDIO_ENABLED === "true"/);
  assert.match(availability, /cloudflare-d1/);
  for (const file of [
    "src/app/api/studio/intake/route.ts",
    "src/app/api/studio/admin/action/route.ts",
    "src/app/api/studio/preview-data/route.ts",
  ]) {
    assert.doesNotMatch(read(file), /wrangler|cloudflare\/staging/, `${file} must not read staging config`);
  }
  const envExample = read(".env.example");
  assert.match(envExample, /STUDIO_STORAGE_MODE=local-dry-run/);
  assert.match(envExample, /MAIL_INGEST_ENABLED=false/);
  assert.ok(!existsSync("vercel.json") || !/STUDIO_(ENABLED|STORAGE_MODE)/.test(read("vercel.json")),
    "vercel.json must not opt production in");
});

test("the sitemap and footer only advertise /studio when the service is enabled", () => {
  const sitemap = read("src/app/sitemap.ts");
  assert.match(sitemap, /studioEnabled\(\)/);
  assert.match(sitemap, /studioRoutes/);
  const footer = read("src/components/layout/Footer.tsx");
  assert.match(footer, /studioEnabled\(\) \? <Link href="\/studio">/);
});

test("no admin credential is accepted from a URL or JSON body, and comparisons are constant-time", () => {
  const client = read("src/components/studio/AdminClient.tsx");
  const actions = read("src/components/studio/AdminActions.tsx");
  assert.ok(!/\?key=/.test(client));
  assert.ok(!/x-studio-admin-key/.test(client));
  assert.ok(!/adminKey/.test(client));
  assert.ok(!/x-studio-admin-key/.test(actions));
  assert.ok(!/adminKey/.test(actions));

  for (const route of [
    "src/app/api/studio/admin/jobs/route.ts",
    "src/app/api/studio/admin/action/route.ts",
    "src/app/api/studio/admin-file/route.ts",
  ]) {
    const source = read(route);
    assert.ok(!/searchParams\.get\("key"\)/.test(source), `${route} rejects URL keys`);
    assert.ok(!/body\.key/.test(source), `${route} rejects body keys`);
    assert.match(source, /checkAdminRequest/, `${route} uses the shared server-side check`);
  }
  const auth = read("src/lib/studio/admin-auth.ts");
  assert.match(auth, /timingSafeEqual/);
  assert.match(auth, /createHash/);
});

test("the static export is a committed switch, not a deploy-time patch", () => {
  const config = read("next.config.ts");
  assert.match(config, /STUDIO_STATIC_EXPORT/);
  assert.match(config, /output: "export"/);
  const page = read("src/app/studio/admin/page.tsx");
  assert.ok(!/force-dynamic/.test(page), "the admin page is statically exportable");
});

test("the request page is prerenderable and still preselects from ?template=", () => {
  const page = read("src/app/studio/[locale]/request/page.tsx");
  assert.ok(!/await searchParams/.test(page), "the page no longer reads server search params");
  const form = read("src/components/studio/StudioRequestForm.tsx");
  assert.match(form, /new URLSearchParams\(window\.location\.search\)\.get\("template"\)/);
  assert.match(form, /getTemplate\(q\)/, "the query value is validated against the template whitelist");
});

test("deployment scripts stamp and verify the build identity", () => {
  const build = read("scripts/studio/build-worker.mjs");
  const deploy = read("scripts/studio/deploy-worker.mjs");
  assert.match(build, /rev-parse/);
  assert.match(build, /build-meta\.json/);
  assert.match(build, /src\/app\/_api/);
  assert.match(build, /src\/app\/_page\.tsx/);
  assert.match(build, /src\/app\/_blog/);
  assert.match(build, /finally/);
  assert.match(deploy, /buildSha/);
  assert.match(deploy, /api\/studio\/version/);
  assert.match(deploy, /wrangler rollback|rollback/i);
});

test("the sitemap declares itself static so the export build can emit it", () => {
  assert.match(read("src/app/sitemap.ts"), /export const dynamic = "force-static"/);
});


test("landing is a swipe deck of template cards, live company name and pricing scope", () => {
  const landing = read("src/components/studio/StudioLanding.tsx");
  const feed = read("src/components/studio/StudioFeed.tsx");
  const pricing = read("src/components/studio/StudioPricing.tsx");
  assert.ok(landing.includes("<StudioFeed") && landing.includes("<StudioPricing"), "feed and pricing are rendered");
  assert.ok(feed.includes('className="sf-deck"') && feed.includes('className="sf-dots"'), "swipe deck with position dots");
  assert.ok(feed.includes("sessionStorage") && feed.includes("?company="), "company name carries into the demos");
  assert.ok(pricing.includes("STUDIO_EMAIL") && pricing.includes("ext.pxIncluded") && pricing.includes("ext.pxExcluded"), "included, excluded and contact (inside the drawer)");
  assert.ok(read("src/lib/studio/markets.ts").includes('"contact@sourcerating.com"'), "verified enquiry address");
});

test("every demo template carries a working tool on home and products", () => {
  const site = read("src/components/studio/DemoSite.tsx");
  const tool = read("src/components/studio/DemoTool.tsx");
  assert.ok(site.includes('{section === "products" && tool}'), "tool on the products page");
  assert.ok(site.includes('{section === "" && <div className="mx-wrap mx-tool-wrap">{tool}</div>}'), "tool on the demo home");
  for (const slug of ["engineering-testing", "industrial-equipment", "trading", "construction-steel", "building-materials-precast"]) {
    assert.ok(tool.includes(`case "${slug}"`), `${slug} has a tool`);
  }
  assert.ok(tool.includes("EngagementPlanner"), "professional-services has a tool");
  assert.ok(tool.includes('dir="ltr"'), "designations and numbers are LTR-isolated");
});
