#!/usr/bin/env node
// Production static export for the Cloudflare Pages project `sr-home-prod`.
// This keeps production indexing metadata (index/follow, canonical, sitemap)
// and deliberately does not apply the preview noindex isolation.
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "..", "..");
const exportDir = join(repoRoot, "out");
const targetDir = join(repoRoot, "cloudflare", "site-prod", "out");
const metaPath = join(targetDir, "build-meta.json");
const allowDirty = process.argv.includes("--allow-dirty");

function fail(message) {
  console.error(`build-prod: ${message}`);
  process.exit(1);
}

function git(args) {
  return execFileSync("git", args, { cwd: repoRoot, encoding: "utf8" }).trim();
}

const sha = git(["rev-parse", "HEAD"]).toLowerCase();
const dirty = git(["status", "--porcelain"]);
if (dirty && !allowDirty) fail("working tree is dirty; commit the exact source before building (or pass --allow-dirty for a local check)");
if (dirty) console.warn("build-prod: WARNING - building from a dirty working tree");

for (const path of [exportDir, targetDir]) {
  const absolute = resolve(path);
  if (!absolute.startsWith(`${repoRoot}\\`) && !absolute.startsWith(`${repoRoot}/`)) fail(`unsafe output path: ${absolute}`);
}
if (existsSync(exportDir)) rmSync(exportDir, { recursive: true, force: true });

const parkFrom = join(repoRoot, "src", "app", "api");
const parkTo = join(repoRoot, "src", "app", "_api");
if (!existsSync(parkFrom)) fail("src/app/api is missing");
if (existsSync(parkTo)) fail("src/app/_api already exists; refusing to move src/app/api");
renameSync(parkFrom, parkTo);

let status = null;
try {
  const env = {
    ...process.env,
    STUDIO_STATIC_EXPORT: "true",
    SITE_PRODUCTION_EXPORT: "true",
    NODE_ENV: "production",
    NEXT_PUBLIC_SUBSCRIBE_ENABLED: "1",
    NEXT_PUBLIC_STUDIO_MANUAL_INTAKE: "1",
  };
  delete env.NEXT_PUBLIC_STATIC_PREVIEW;
  delete env.NEXT_PUBLIC_STUDIO_V2_ONLY;
  const build = spawnSync("npm", ["exec", "--", "next", "build"], {
    cwd: repoRoot,
    stdio: "inherit",
    shell: process.platform === "win32",
    env,
  });
  status = build.status;
} finally {
  renameSync(parkTo, parkFrom);
}
if (status !== 0) fail("next build failed");

function readOut(rel) {
  const file = join(exportDir, rel);
  if (!existsSync(file)) fail(`production export is missing ${rel}`);
  return readFileSync(file, "utf8");
}

const indexHtml = readOut("index.html");
const blogHtml = readOut("blog.html");
const riskHtml = readOut("risk-screen.html");
const v2Html = readOut("studio/en/v2.html");
const sampleHtml = readOut("studio/en/v2/sample/trading.html");
const robots = readOut("robots.txt");
const sitemap = readOut("sitemap.xml");
const indexMain = indexHtml.match(/<main[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? "";

if (!/content="index, follow"/.test(indexHtml)) fail("production / is not indexable");
if (!indexHtml.includes('class="ins-home"') || !indexHtml.includes('href="/studio/en/v2"')) {
  fail("production / must render the SR Insight home with its SR Studio entry");
}
if (!indexMain.includes('class="ins-filter"') || !indexMain.includes('class="editorial-card"')) {
  fail("production / must reuse the SR Insight filter and article library");
}
if (!indexMain.includes('href="/?topic=Tenders"') || !indexMain.includes('href="/?page=2"')) {
  fail("production / filter bar must expose Tenders and keep pagination on /");
}
if (/ins-more-menu|<summary>More<\/summary>/.test(indexMain) || !indexMain.includes('href="/?topic=Markets"')) {
  fail("production / filter bar must use flat horizontal tabs without a More menu");
}
if (!indexMain.includes('href="#newsletter"')) {
  fail("production / home is missing its subscribe anchor");
}
if (/href="\/contact"|href="\/studio\/en\/v2"/.test(indexMain)) {
  fail("production / home must not duplicate inquiry or Studio links in the masthead");
}
if (/href="\/risk-screen"/.test(indexMain)) fail("production / main must not promote /risk-screen above the footer");
if (!indexHtml.includes('href="/risk-screen"')) fail("production footer must keep the small /risk-screen entry");
if (/class="ins-home-(deck|latest|topics-note|topics-subscribe|conversion)"/.test(indexMain)) {
  fail("production / home must stay compact");
}
for (const [route, html] of [["/", indexHtml], ["/blog", blogHtml], ["/risk-screen", riskHtml]]) {
  if (!html.includes('<header class="ins-top"') || /<header[^>]*class="editorial-header"/.test(html)) {
    fail(`production ${route} must use the unified SR Insight masthead`);
  }
}
if (!/content="index, follow"/.test(blogHtml)) fail("production /blog is not indexable");
if (!blogHtml.includes('class="ins-filter"') || !blogHtml.includes('class="editorial-card"') || !blogHtml.includes("editorial-pager")) {
  fail("production /blog must remain the paginated article library");
}
if (/ins-more-menu|<summary>More<\/summary>/.test(blogHtml) || !blogHtml.includes('href="/blog?topic=Markets"')) {
  fail("production /blog filter bar must use flat horizontal tabs without a More menu");
}
if (!/content="index, follow"/.test(v2Html)) fail("production /studio/en/v2 is not indexable");
if (!/content="noindex, nofollow"/.test(sampleHtml)) fail("sample pages must remain noindex");
if (!robots.includes("Allow: /") || /^Disallow:\s*\/\s*$/m.test(robots)) fail("production robots.txt is not production-safe");
if (!sitemap.includes("https://www.sourcerating.com/studio/en/v2")) fail("production sitemap is missing the V2 entry");
if (sitemap.includes("/studio/en/v2/sample/")) fail("production sitemap must not list sample pages");
if (indexHtml.includes("This preview cannot send forms") || blogHtml.includes("This preview cannot send forms")) fail("preview-only form notice leaked into production");
if (/_vercel\//.test(indexHtml)) fail("Vercel analytics payload leaked into the Cloudflare export");

const insights = JSON.parse(readFileSync(join(repoRoot, "src/content/blog/insights-phase1.json"), "utf8"));
const expectedTopics = [
  "Supplier & Factory",
  "Production & Products",
  "Quality & Inspection",
  "Pricing & Negotiation",
  "Packaging & Logistics",
  "Policy & Customs",
  "Contracts & Payment",
  "Markets",
];
const baseline = insights.baseline;
if (
  !baseline ||
  baseline.total !== 63 ||
  baseline.indexable !== 54 ||
  baseline.noindex !== 9 ||
  baseline.tiers?.A !== 15 ||
  baseline.tiers?.B !== 39 ||
  baseline.tiers?.C !== 9 ||
  !Array.isArray(baseline.slugs) || baseline.slugs.length !== 63 ||
  !Array.isArray(baseline.aSlugs) || baseline.aSlugs.length !== 15 ||
  !Array.isArray(baseline.cSlugs) || baseline.cSlugs.length !== 9
) {
  fail("Insights Phase 1 baseline metadata is missing or changed");
}
const baselineSlugs = new Set(baseline.slugs);
const baselineASlugs = new Set(baseline.aSlugs);
const baselineCSlugs = new Set(baseline.cSlugs);
if (!Array.isArray(insights.articles)) fail("Insights Phase 1 has no articles array");
const seenInsightSlugs = new Set();
for (const article of insights.articles) {
  if (!article.slug || seenInsightSlugs.has(article.slug)) fail(`invalid or duplicate Insight slug: ${article.slug || "(empty)"}`);
  seenInsightSlugs.add(article.slug);
  if (!expectedTopics.includes(article.topic)) fail(`${article.slug} has an invalid Insights topic: ${article.topic}`);
  if (!["A", "B", "C"].includes(article.tier)) fail(`${article.slug} has an invalid Insights tier`);
  if (!["guide", "news", "tender"].includes(article.kind ?? "guide")) fail(`${article.slug} has an invalid Insights kind`);
  if (article.kind === "tender") {
    const tender = article.tender;
    if (
      !tender ||
      !/^[A-Z0-9][A-Z0-9_-]{3,63}$/.test(tender.tender_id ?? "") ||
      !tender.source || !tender.title || !tender.buyer || !tender.country || !tender.category ||
      !/^\d{4}-\d{2}-\d{2}$/.test(tender.publish_date ?? "") ||
      !/^\d{4}-\d{2}-\d{2}$/.test(tender.deadline ?? "") ||
      tender.deadline < tender.publish_date ||
      !/^https:\/\//.test(tender.source_url ?? "") ||
      !/^[a-f0-9]{64}$/i.test(tender.dedup_hash ?? "")
    ) {
      fail(`${article.slug} has incomplete Tender metadata`);
    }
    if (tender.status === "open") {
      if (article.tier === "C" || article.archived || !article.indexable || !article.inFeed || !article.inSitemap || !article.cta) {
        fail(`${article.slug} open tender must be indexable and promoted`);
      }
    } else if (tender.status === "closed" || tender.status === "archived") {
      if (article.tier !== "C" || !article.archived || article.indexable || article.inFeed || article.inSitemap || article.cta) {
        fail(`${article.slug} closed/archived tender must be noindex and demoted`);
      }
    } else {
      fail(`${article.slug} has an invalid Tender status: ${tender.status}`);
    }
  } else if (article.tender) {
    fail(`${article.slug} has Tender metadata without kind "tender"`);
  }
  if (!article.mobileCover?.src || article.canonicalPath !== `/blog/${article.slug}`) {
    fail(`${article.slug} is missing its canonical path or mobile cover fallback`);
  }
  if (article.tier === "C") {
    if (article.indexable || article.inFeed || article.inSitemap || article.cta) {
      fail(`${article.slug} is C-tier but not fully noindex/unlisted`);
    }
  } else if (!article.indexable || !article.inFeed || !article.inSitemap || (!article.cta && !article.archived)) {
    fail(`${article.slug} is A/B but missing indexability or CTA`);
  }
  if (baselineSlugs.has(article.slug)) {
    const expectedTier = baselineASlugs.has(article.slug) ? "A" : baselineCSlugs.has(article.slug) ? "C" : "B";
    if (article.tier !== expectedTier) fail(`baseline tier changed for ${article.slug}: expected ${expectedTier}`);
  }
}
for (const slug of baselineSlugs) {
  if (!seenInsightSlugs.has(slug)) fail(`baseline Insight is missing: ${slug}`);
}
const indexableInsights = insights.articles.filter((article) => article.inSitemap);
const hiddenInsights = insights.articles.filter((article) => !article.inSitemap);
if (
  insights.summary?.total !== insights.articles.length ||
  insights.summary?.indexable !== indexableInsights.length ||
  insights.summary?.noindex !== hiddenInsights.length ||
  Object.keys(insights.summary?.topics || {}).length !== 8 ||
  Object.values(insights.summary?.topics || {}).some((count) => count < 1)
) {
  fail("Insights Phase 1 must expose 8 non-empty topics");
}
for (const article of indexableInsights) {
  if (!sitemap.includes(`https://www.sourcerating.com${article.canonicalPath}`)) {
    fail(`production sitemap is missing indexable Insight: ${article.slug}`);
  }
}
for (const article of hiddenInsights) {
  if (sitemap.includes(`https://www.sourcerating.com${article.canonicalPath}`)) {
    fail(`production sitemap includes C-tier Insight: ${article.slug}`);
  }
}
const sampleInsightA = insights.articles.find((article) => article.tier === "A");
const sampleInsightC = insights.articles.find((article) => article.tier === "C");
if (!sampleInsightA || !sampleInsightC) fail("Insights Phase 1 is missing A/C samples");
const insightAHtml = readOut(`blog/${sampleInsightA.slug}.html`);
const insightCHtml = readOut(`blog/${sampleInsightC.slug}.html`);
const insightASlots = [...insightAHtml.matchAll(/data-insight-slot="(inline|aside|footer)"/g)].map((match) => match[1]);
if (
  !/content="index, follow"/.test(insightAHtml) ||
  !insightAHtml.includes("data-insight-cta=") ||
  insightASlots.length !== 3 ||
  new Set(insightASlots).size !== insightASlots.length ||
  !insightAHtml.includes("/studio/en/v2?from=guide&amp;slot=footer&amp;topic=")
) {
  fail(`${sampleInsightA.slug} must be indexable with three source-tagged CTA slots`);
}
if (
  !/content="noindex, follow"/.test(insightCHtml) ||
  insightCHtml.includes("data-insight-cta=") ||
  /data-insight-slot="(inline|aside|footer)"/.test(insightCHtml)
) {
  fail(`${sampleInsightC.slug} must stay noindex without promotional slots`);
}
const sampleOpenTender = insights.articles.find((article) => article.kind === "tender" && article.tender?.status === "open");
const sampleDemotedTender = insights.articles.find((article) => article.kind === "tender" && article.tender?.status !== "open");
if (!sampleOpenTender || !sampleDemotedTender) fail("Insights Tenders samples are missing");
const openTenderHtml = readOut(`blog/${sampleOpenTender.slug}.html`);
const demotedTenderHtml = readOut(`blog/${sampleDemotedTender.slug}.html`);
const openTenderSlots = [...openTenderHtml.matchAll(/data-insight-slot="(inline|aside|footer)"/g)].map((match) => match[1]);
if (
  !/content="index, follow"/.test(openTenderHtml) ||
  !openTenderHtml.includes('data-insight-kind="tender"') ||
  !openTenderHtml.includes("data-insight-cta=") ||
  openTenderSlots.includes("inline") ||
  !openTenderSlots.includes("aside") ||
  !openTenderSlots.includes("footer")
) {
  fail(`${sampleOpenTender.slug} open tender must be indexable with Tender soft-routing slots`);
}
if (
  !/content="noindex, follow"/.test(demotedTenderHtml) ||
  demotedTenderHtml.includes("data-insight-cta=") ||
  /data-insight-slot="(inline|aside|footer)"/.test(demotedTenderHtml)
) {
  fail(`${sampleDemotedTender.slug} closed/archived tender must stay noindex without slots`);
}

if (existsSync(targetDir)) rmSync(targetDir, { recursive: true, force: true });
mkdirSync(targetDir, { recursive: true });
cpSync(exportDir, targetDir, { recursive: true });

// Next on Windows writes route-prefetch files as folders
// (__next.blog/__PAGE__.txt); flatten them for the static host.
const flatten = (dir) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const full = join(dir, entry.name);
    if (!entry.name.startsWith("__next.")) {
      flatten(full);
      continue;
    }
    const move = (from, name) => {
      for (const child of readdirSync(from, { withFileTypes: true })) {
        if (child.isDirectory()) move(join(from, child.name), `${name}.${child.name}`);
        else renameSync(join(from, child.name), join(dir, `${name}.${child.name}`));
      }
    };
    move(full, entry.name);
    rmSync(full, { recursive: true, force: true });
  }
};
flatten(targetDir);

writeFileSync(join(targetDir, "_redirects"), "/favicon.ico /brand/sr-studio-mark.svg 302\n", "utf8");
writeFileSync(join(targetDir, "_headers"), `/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Content-Security-Policy: frame-ancestors 'none'
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()
  ! Access-Control-Allow-Origin
`, "utf8");

const meta = {
  buildSha: sha,
  builtAt: new Date().toISOString(),
  node: process.version,
  dirty: Boolean(dirty),
  production: true,
  site: true,
  subject: git(["show", "-s", "--format=%s", "HEAD"]),
};
writeFileSync(metaPath, `${JSON.stringify(meta, null, 2)}\n`, "utf8");
console.log(`build-prod: wrote ${metaPath}`);
console.log("build-prod: next step -> npm run prod:site:deploy");
