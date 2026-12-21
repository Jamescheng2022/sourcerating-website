import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import { test } from "node:test";
import ts from "typescript";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { buildBlueprint, loadRawPosts } from "./migrate-insights-phase1.mjs";

const root = process.cwd();
const nativeRequire = createRequire(import.meta.url);
const cache = new Map();

function load(file) {
  if (cache.has(file)) return cache.get(file).exports;
  if (file.endsWith(".json")) {
    const data = JSON.parse(fs.readFileSync(path.join(root, file), "utf8"));
    cache.set(file, { exports: data });
    return data;
  }
  const source = fs.readFileSync(path.join(root, file), "utf8");
  const code = ts.transpileModule(source, {
    fileName: file,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  }).outputText;
  const mod = { exports: {} };
  cache.set(file, mod);
  const requireLocal = (id) => {
    if (id === "next/link" || id === "next/image") {
      return {
        __esModule: true,
        default: ({ children, ...props }) => React.createElement(id === "next/image" ? "img" : "a", props, children),
      };
    }
    if (id === "next/navigation") return { notFound: () => { throw Error("NOT_FOUND"); } };
    if (id === "lucide-react") {
      return new Proxy({}, { get: () => (props) => React.createElement("svg", props) });
    }
    if (id.startsWith("./") && id.endsWith(".ts")) {
      return load(path.join(path.dirname(file), id));
    }
    if (id.startsWith("@/")) {
      const base = "src/" + id.slice(2);
      if (base.endsWith(".json")) return load(base);
      for (const candidate of [base, `${base}.ts`, `${base}.tsx`]) {
        if (fs.existsSync(path.join(root, candidate))) return load(candidate);
      }
      throw new Error(`cannot resolve ${id}`);
    }
    return nativeRequire(id);
  };
  vm.runInNewContext(code, {
    module: mod,
    exports: mod.exports,
    require: requireLocal,
    URL,
    Date,
    process: { env: {} },
  }, { filename: file, timeout: 10_000 });
  return mod.exports;
}

const { blogPosts, indexableBlogPosts, getBlogPost } = load("src/data/blog.ts");
const blueprint = JSON.parse(fs.readFileSync(path.join(root, "src/content/blog/insights-phase1.json"), "utf8"));
const { ArticleFeed } = load("src/components/editorial/ArticleFeed.tsx");
const { InsightCtaSlot } = load("src/components/editorial/InsightCtaSlot.tsx");
const { MAX_INSIGHT_SLOTS, insightStudioHref, planInsightSlots } = load("src/lib/insight-slots.ts");
const { effectiveTenderStatus, isExternalTenderSource, resolveTenderIcon, TENDER_ICON_KEYS, tenderDedupPreimage, tenderDeadlineLabel, tenderDaysRemaining, tenderSourceKey, tenderSourceShortLabel, tenderStatusRank, validateTenderMeta } = load("src/lib/tenders.ts");
const { TenderSummaryCard } = load("src/components/editorial/TenderSummaryCard.tsx");
const { normalizeTenderBucketPreferences, tenderBucketOptions, tenderDigestSourcePath, tenderMatchesBucket } = load("src/lib/tender-buckets.ts");
const { normalizeSavedTenderViews, removeSavedTenderView, savedTenderViewName, upsertSavedTenderView } = load("src/lib/tender-views.ts");
const articlePage = load("src/app/blog/[slug]/page.tsx");
const sitemap = load("src/app/sitemap.ts").default;
const { feedPageCount, PAGE_SIZE } = load("src/lib/article-feed-params.ts");

function descendants(node, output = []) {
  if (!node || typeof node !== "object") return output;
  if (Array.isArray(node)) {
    for (const item of node) descendants(item, output);
    return output;
  }
  output.push(node);
  for (const value of Object.values(node.props || {})) descendants(value, output);
  return output;
}

const topics = [
  "Supplier & Factory",
  "Production & Products",
  "Quality & Inspection",
  "Pricing & Negotiation",
  "Packaging & Logistics",
  "Policy & Customs",
  "Contracts & Payment",
  "Markets",
];

test("Phase 1 preserves the 63-article baseline and supports dynamic growth", () => {
  assert.ok(blogPosts.length >= 63);
  assert.equal(new Set(blogPosts.map((post) => post.slug)).size, blogPosts.length);
  assert.equal(blueprint.baseline.total, 63);
  assert.equal(blueprint.baseline.indexable, 54);
  assert.equal(blueprint.baseline.noindex, 9);
  assert.deepEqual(blueprint.baseline.tiers, { A: 15, B: 39, C: 9 });
  assert.equal(blueprint.baseline.slugs.length, 63);
  assert.equal(blueprint.baseline.aSlugs.length, 15);
  assert.equal(blueprint.baseline.cSlugs.length, 9);
  const baselineSlugs = new Set(blueprint.baseline.slugs);
  const baselinePosts = blogPosts.filter((post) => baselineSlugs.has(post.slug));
  assert.equal(baselinePosts.length, 63);
  assert.equal(baselinePosts.filter((post) => post.tier === "A").length, 15);
  assert.equal(baselinePosts.filter((post) => post.tier === "B").length, 39);
  assert.equal(baselinePosts.filter((post) => post.tier === "C").length, 9);
  assert.equal(baselinePosts.filter((post) => post.indexable).length, 54);
  assert.equal(baselinePosts.filter((post) => !post.indexable).length, 9);
  for (const post of baselinePosts) assert.equal(post.author, "James Cheng");
  assert.equal(blueprint.schemaVersion, 1);
  assert.equal(blueprint.summary.total, blogPosts.length);
  assert.equal(blueprint.summary.indexable, blogPosts.filter((post) => post.indexable).length);
  assert.equal(blueprint.summary.noindex, blogPosts.filter((post) => !post.indexable).length);
  assert.deepEqual(Object.keys(blueprint.summary.topics), topics);
  for (const topic of topics) assert.ok(blueprint.summary.topics[topic] > 0, `${topic} has articles`);
});

test("every article has the unified Insights schema, normalized body and usable mobile cover", () => {
  for (const post of blogPosts) {
    assert.ok(topics.includes(post.topic));
    assert.equal(post.category, post.topic);
    assert.ok(["guide", "news", "tender"].includes(post.kind), `${post.slug}: kind`);
    assert.equal(typeof post.archived, "boolean", `${post.slug}: archived flag`);
    if (post.kind === "tender") {
      assert.ok(post.tender, `${post.slug}: tender metadata`);
      assert.deepEqual(
        JSON.parse(JSON.stringify(validateTenderMeta(post.tender))),
        JSON.parse(JSON.stringify(post.tender)),
        `${post.slug}: normalized tender metadata`,
      );
      assert.equal(post.tender.title, post.title, `${post.slug}: tender title`);
      assert.equal(post.tender.publish_date, post.date, `${post.slug}: tender publish date`);
      assert.equal(
        createHash("sha256").update(tenderDedupPreimage(post.tender)).digest("hex"),
        post.tender.dedup_hash,
        `${post.slug}: deterministic dedup hash`,
      );
      if (post.tender.status === "open") {
        assert.notEqual(post.tier, "C");
        assert.equal(post.archived, false);
        assert.equal(post.indexable, true);
        assert.equal(post.inFeed, true);
        assert.equal(post.inSitemap, true);
        assert.ok(post.cta);
      } else {
        assert.equal(post.tier, "C");
        assert.equal(post.archived, true);
        assert.equal(post.indexable, false);
        assert.equal(post.inFeed, false);
        assert.equal(post.inSitemap, false);
        assert.equal(post.cta, undefined);
      }
    } else {
      assert.equal(post.tender, undefined, `${post.slug}: tender metadata requires tender kind`);
    }
    assert.equal(post.canonicalPath, `/blog/${post.slug}`);
    assert.match(post.dateModified, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(post.readTime, /^[1-9]\d* min read$/);
    assert.ok(typeof post.author === "string" && post.author.trim().length > 0);
    assert.equal(post.language, "en");
    assert.ok(post.articleBody.length > 0, `${post.slug}: body blocks`);
    assert.equal(post.sections.length, 0, `${post.slug}: legacy sections normalized`);
    assert.ok(post.coverImage.mobileSrc, `${post.slug}: mobile cover fallback`);
    assert.ok(fs.existsSync(path.join(root, "public", post.coverImage.mobileSrc.slice(1))), `${post.slug}: mobile cover file`);
    if (post.tier === "C") {
      assert.equal(post.indexable, false);
      assert.equal(post.inFeed, false);
      assert.equal(post.inSitemap, false);
      assert.equal(post.cta, undefined);
    } else if (post.archived) {
      assert.equal(post.cta, undefined);
    } else {
      assert.equal(post.indexable, true);
      assert.equal(post.inFeed, true);
      assert.equal(post.inSitemap, true);
      assert.ok(post.cta);
      assert.match(post.cta.href, /^\/(?!\/)/);
      if (post.cta.secondaryHref) assert.match(post.cta.secondaryHref, /^\/(?!\/)/);
    }
    assert.equal(getBlogPost(post.slug)?.slug, post.slug);
  }
});

test("the public feed shows every indexable article across 8 working topics and hides non-indexable posts", () => {
  const allCards = [];
  const pageCount = feedPageCount(indexableBlogPosts.length);
  for (let page = 1; page <= pageCount; page++) {
    const html = renderToStaticMarkup(React.createElement(ArticleFeed, { posts: blogPosts, page: String(page) }));
    const cards = [...html.matchAll(/href="\/blog\/([^"]+)"/g)].map((match) => match[1]);
    allCards.push(...cards);
    assert.match(html, new RegExp(`Page ${page} of ${pageCount}`));
  }
  assert.equal(allCards.length, indexableBlogPosts.length);
  assert.equal(new Set(allCards).size, indexableBlogPosts.length);
  assert.deepEqual(new Set(allCards), new Set(indexableBlogPosts.map((post) => post.slug)));
  for (const post of blogPosts.filter((item) => !item.inFeed)) {
    assert.ok(!allCards.includes(post.slug), `${post.slug} stays out of the feed`);
  }
  for (const topic of topics) {
    const html = renderToStaticMarkup(React.createElement(ArticleFeed, { posts: blogPosts, topic }));
    assert.ok((html.match(/class="editorial-card"/g) || []).length > 0, `${topic} filter renders cards`);
  }
});

test("the Tenders filter maps to tender articles and shows a clear empty state", () => {
  const guidesOnly = blogPosts.filter((post) => post.kind !== "tender");
  const empty = renderToStaticMarkup(React.createElement(ArticleFeed, { posts: guidesOnly, topic: "Tenders" }));
  assert.equal((empty.match(/class="editorial-card"/g) || []).length, 0);
  assert.match(empty, /No tender notices published yet\./);
  const sample = blogPosts.find((post) => post.tender?.status === "open");
  assert.ok(sample);
  const tender = { ...sample, slug: "tender-filter-check", title: "Tender Filter Check" };
  const now = new Date(`${sample.tender.publish_date}T00:00:00Z`);
  const html = renderToStaticMarkup(React.createElement(ArticleFeed, { posts: [tender], topic: "Tenders", now }));
  assert.equal((html.match(/class="editorial-card"/g) || []).length, 1);
  assert.match(html, /Tender Filter Check/);
});

test("static Tenders samples sort open first, show one-line meta and keep closed/archived demoted", async () => {
  const tenders = blogPosts.filter((post) => post.kind === "tender");
  assert.ok(tenders.length >= 3, "static tender samples exist");
  const open = tenders.filter((post) => post.tender.status === "open");
  const demoted = tenders.filter((post) => post.tender.status !== "open");
  assert.ok(open.length >= 1 && demoted.length >= 2);
  for (const post of open) assert.equal(post.tier, "B");
  for (const post of demoted) assert.equal(post.tier, "C");

  const pageCount = feedPageCount(tenders.length);
  const pagesHtml = [];
  for (let page = 1; page <= pageCount; page++) {
    const pageHtml = renderToStaticMarkup(React.createElement(ArticleFeed, { posts: blogPosts, topic: "Tenders", page: String(page) }));
    if (page === 1) {
      assert.equal((pageHtml.match(/class="editorial-card"/g) || []).length, Math.min(tenders.length, PAGE_SIZE + 1));
    }
    if (pageCount > 1) {
      assert.match(pageHtml, new RegExp(`Page ${page} of ${pageCount}`));
    }
    pagesHtml.push(pageHtml);
  }
  const html = pagesHtml.join("");
  assert.equal((html.match(/class="ins-tender-meta"/g) || []).length, tenders.length);
  assert.equal((html.match(/class="ins-kicker ins-tender-kicker"/g) || []).length, tenders.length);
  assert.match(html, /Tender · Open/);
  assert.match(html, /Port equipment/);
  assert.match(html, /Tender · Closed/);
  assert.match(html, /Structural steel/);
  assert.match(html, /Tender · Archived/);
  assert.match(html, /Inspection services/);
  assert.doesNotMatch(html, /Supplier &amp; Factory|Quality &amp; Inspection/);
  assert.match(html, /Netherlands/);
  assert.match(html, /Closes Feb 28, 2027/);
  assert.match(html, /Open/);
  assert.match(html, /Poland/);
  assert.match(html, /Closed/);
  assert.match(html, /Archived/);
  // Compact deduplicated Tender Radar list assertions:
  assert.match(pagesHtml[0], /data-tender-list=""/);
  assert.doesNotMatch(pagesHtml[0], /data-lead/);
  assert.match(pagesHtml[0], /data-tender-source="ted-eu">TED-EU</);
  assert.match(pagesHtml[0], /data-tender-source="ungm">UNGM</);
  assert.match(pagesHtml[0], /data-tender-source="world-bank">World Bank</);
  assert.match(pagesHtml[0], /Official notice/);
  assert.match(pagesHtml[0], /Pub Dec 18, 2026/);
  assert.match(html, /Local sample/);
  assert.doesNotMatch(html, /ins-tender-thumb/);
  for (const pageHtml of pagesHtml) {
    const listMatch = pageHtml.match(/<div class="ins-tender-list" data-tender-list="">([\s\S]*?)<\/div><div id="newsletter"|<div class="ins-tender-list" data-tender-list="">([\s\S]*?)<\/section>/);
    const listHtml = listMatch ? (listMatch[1] ?? listMatch[2]) : "";
    assert.ok(listHtml.length > 0, "tender list markup rendered");
    assert.doesNotMatch(listHtml, /<img\b/, "tender list rows must not render photo thumbnails");
  }
  const page1Icons = [...pagesHtml[0].matchAll(/class="ins-tender-icon" data-tender-icon="([^"]+)" data-tender-tone="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(page1Icons.length, Math.min(tenders.length, PAGE_SIZE + 1));
  for (const iconKey of page1Icons) {
    assert.ok(TENDER_ICON_KEYS.includes(iconKey), `valid tender icon key: ${iconKey}`);
  }
  assert.equal(new Set(page1Icons).size, page1Icons.length, "page 1 tender category icons must be visually distinct");
  const allIcons = [...html.matchAll(/class="ins-tender-icon" data-tender-icon="([^"]+)" data-tender-tone="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(allIcons.length, tenders.length);
  assert.equal((html.match(/class="ins-tender-svg"/g) || []).length, tenders.length, "each tender row renders an inline line icon SVG");
  for (let i = 1; i < allIcons.length; i++) {
    assert.notEqual(allIcons[i], allIcons[i - 1], `adjacent tender rows ${i - 1} and ${i} must not share an icon`);
  }
  assert.equal(resolveTenderIcon({ category: "Construction & Infrastructure", title: "Highway bridge civil works" }).key, "bridge-civil");
  assert.equal(resolveTenderIcon({ category: "Equipment", title: "TB diagnostics and laboratory equipment" }).key, "medical-lab");
  assert.equal(resolveTenderIcon({ category: "Equipment & Vehicles", title: "Heavy rescue and firefighting vehicles" }).key, "fire-rescue");
  assert.equal(resolveTenderIcon({ category: "Equipment & Vehicles", title: "Municipal dump truck fleet supply" }).key, "equipment-vehicles");
  assert.equal(resolveTenderIcon({ category: "Energy & Power Infrastructure", title: "110kV substation transformer upgrade" }).key, "power-grid");
  assert.equal(resolveTenderIcon({ category: "Energy & Electrical Engineering", title: "Electrical installation for sports hall" }).key, "electrical-install");
  assert.equal(resolveTenderIcon({ category: "Infrastructure & Equipment", title: "Flood early warning and pump station" }).key, "water-flood");
  assert.equal(resolveTenderIcon({ category: "Building Materials", title: "Bituminous mixtures framework" }).key, "materials-road");
  assert.equal(resolveTenderIcon({ category: "Structural steel", title: "Structural steel fabrication package" }).key, "structural-steel");
  assert.equal(resolveTenderIcon({ category: "Port equipment", title: "Container terminal crane supply" }).key, "port-logistics");
  assert.equal(resolveTenderIcon({ category: "Advisory", title: "Public procurement consulting framework" }).key, "consulting-procurement");
  assert.equal(tenderSourceShortLabel({ source: "TED Europa", tender_id: "TED-EU-880491-2026" }), "TED-EU");
  assert.equal(tenderSourceShortLabel({ source: "UNGM", tender_id: "UNGM-326167" }), "UNGM");
  assert.equal(tenderSourceShortLabel({ source: "World Bank", tender_id: "WORLDBANK-OP00483037" }), "World Bank");
  assert.equal(tenderSourceKey({ source: "World Bank", tender_id: "WORLDBANK-OP00483037" }), "world-bank");
  assert.equal(isExternalTenderSource("https://ted.europa.eu/en/notice/-/detail/880491-2026"), true);
  assert.equal(isExternalTenderSource("https://www.sourcerating.com/blog/sample-tender-port-terminal-crane-prequalification"), false);
  const statuses = [...html.matchAll(/data-tender-status="(open|closed|archived)"/g)]
    .map((match) => match[1]);
  assert.ok(statuses.length >= tenders.length);
  const metaStatuses = [...html.matchAll(/class="ins-tender-meta" data-tender-status="(open|closed|archived)"/g)]
    .map((match) => match[1]);
  assert.deepEqual(metaStatuses, [...metaStatuses].sort((a, b) => tenderStatusRank(a) - tenderStatusRank(b)));

  for (const post of tenders) {
    const metadata = await articlePage.generateMetadata({ params: Promise.resolve({ slug: post.slug }) });
    assert.equal(metadata.robots.index, post.tender.status === "open", `${post.slug}: tender indexability`);
  }
  const sitemapUrls = new Set(sitemap().map((entry) => entry.url));
  assert.ok(sitemapUrls.has(`https://www.sourcerating.com/blog/${open[0].slug}`));
  for (const post of demoted) assert.ok(!sitemapUrls.has(`https://www.sourcerating.com/blog/${post.slug}`));
});

test("Tenders country/status filters sync with URL and stay hidden outside the Tenders view", () => {
  const general = renderToStaticMarkup(React.createElement(ArticleFeed, { posts: blogPosts, topic: "All" }));
  assert.doesNotMatch(general, /data-tender-radar/);

  const tenders = renderToStaticMarkup(React.createElement(ArticleFeed, { posts: blogPosts, topic: "Tenders", basePath: "/" }));
  assert.match(tenders, /data-tender-radar/);
  assert.match(tenders, /data-country-option="Netherlands"/);
  assert.match(tenders, /data-country-option="Poland"/);
  assert.match(tenders, /data-country-option="Germany"/);
  assert.equal((tenders.match(/data-country-option="Netherlands"/g) || []).length, 1, "countries are deduplicated");
  assert.match(tenders, /data-status-option="open"/);
  assert.match(tenders, /data-status-option="closed"/);
  assert.match(tenders, /data-status-option="archived"/);
  assert.ok(tenders.includes('href="/?topic=Tenders&amp;country=Netherlands"'));
  assert.ok(tenders.includes('href="/?topic=Tenders&amp;status=open"'));
  assert.match(tenders, /Your radar · this browser/);
  assert.match(tenders, /Name this view/);
  assert.match(tenders, /Save view/);
  assert.match(tenders, /Copy radar link/);

  const netherlands = renderToStaticMarkup(React.createElement(ArticleFeed, { posts: blogPosts, topic: "Tenders", country: "Netherlands", status: "open" }));
  assert.equal((netherlands.match(/class="editorial-card"/g) || []).length, 1);
  assert.match(netherlands, /sample-tender-port-terminal-crane-prequalification/);
  assert.doesNotMatch(netherlands, /sample-tender-structural-steel-fabrication-package/);
  const lowercaseCountry = renderToStaticMarkup(React.createElement(ArticleFeed, { posts: blogPosts, topic: "Tenders", country: "netherlands" }));
  assert.equal((lowercaseCountry.match(/class="editorial-card"/g) || []).length, 1);
  assert.match(lowercaseCountry, /aria-current="page" data-country-option="Netherlands"/);

  const polandClosed = renderToStaticMarkup(React.createElement(ArticleFeed, { posts: blogPosts, topic: "Tenders", country: "Poland", status: "closed" }));
  assert.equal((polandClosed.match(/class="editorial-card"/g) || []).length, 1);
  assert.match(polandClosed, /sample-tender-structural-steel-fabrication-package/);

  const polandOpen = renderToStaticMarkup(React.createElement(ArticleFeed, { posts: blogPosts, topic: "Tenders", country: "Poland", status: "open" }));
  const expectedPolandOpen = blogPosts.filter((post) => post.kind === "tender" && post.tender?.country === "Poland" && post.tender?.status === "open").length;
  assert.equal((polandOpen.match(/class="editorial-card"/g) || []).length, Math.min(expectedPolandOpen, PAGE_SIZE + 1));
  assert.doesNotMatch(polandOpen, /sample-tender-structural-steel-fabrication-package/);

  const none = renderToStaticMarkup(React.createElement(ArticleFeed, { posts: blogPosts, topic: "Tenders", country: "Netherlands", status: "closed" }));
  assert.equal((none.match(/class="editorial-card"/g) || []).length, 0);
  assert.match(none, /No tender notices match these filters\./);
  assert.ok(none.includes('href="/blog?topic=Tenders"'));

  const allTendersCount = blogPosts.filter((post) => post.kind === "tender").length;
  const invalid = renderToStaticMarkup(React.createElement(ArticleFeed, { posts: blogPosts, topic: "Tenders", country: "Atlantis", status: "invalid" }));
  assert.equal((invalid.match(/class="editorial-card"/g) || []).length, Math.min(allTendersCount, PAGE_SIZE + 1));
});

test("expired open notices are demoted in the public feed and excluded from every digest window", () => {
  const open = blogPosts.find((post) => post.slug === "sample-tender-port-terminal-crane-prequalification");
  assert.ok(open);
  const now = new Date("2027-03-01T00:00:00.000Z");
  const render = (topic, status) => {
    const count = blogPosts.filter((post) => {
      const effectiveStatus = post.tender ? effectiveTenderStatus(post.tender, now) : undefined;
      if (topic === "Tenders") return post.kind === "tender" && post.tender && (!status || effectiveStatus === status);
      return post.inFeed !== false && (!post.tender || effectiveStatus === "open");
    }).length;
    const pageCount = feedPageCount(count);
    let out = "";
    for (let page = 1; page <= pageCount; page++) {
      out += renderToStaticMarkup(React.createElement(ArticleFeed, {
        posts: blogPosts, now, topic, status, page: String(page),
      }));
    }
    return out;
  };
  assert.doesNotMatch(render("All"), /sample-tender-port-terminal-crane-prequalification/);
  assert.doesNotMatch(render("Tenders", "open"), /sample-tender-port-terminal-crane-prequalification/);
  const closed = render("Tenders", "closed");
  assert.match(closed, /sample-tender-port-terminal-crane-prequalification/);
  assert.doesNotMatch(closed, /data-lead|data-tender-status="open"/);
  const defaults = normalizeTenderBucketPreferences({});
  assert.equal(tenderMatchesBucket(open.tender, defaults, now), false);
  assert.equal(tenderMatchesBucket(open.tender, { ...defaults, deadline: "30d" }, now), false);
  const lastMoment = new Date(now.getTime() - 1);
  assert.equal(tenderMatchesBucket(open.tender, defaults, lastMoment), true);
  assert.equal(tenderMatchesBucket(open.tender, { ...defaults, deadline: "30d" }, lastMoment), true);
});

test("saved tender radar views normalize, deduplicate and delete safely", () => {
  assert.deepEqual(JSON.parse(JSON.stringify(normalizeSavedTenderViews(null))), []);
  const normalized = normalizeSavedTenderViews([
    { id: "view-1", name: "Poland steel", country: " Poland ", status: "closed", query: "  steel  " },
    { id: "view-1", name: "duplicate id", country: "Germany", status: "archived", query: "" },
    { id: "", name: "missing id", country: "Netherlands", status: "open", query: "" },
    { id: "view-2", name: "", country: "Netherlands", status: "invalid", query: "" },
  ]);
  assert.equal(normalized.length, 2);
  assert.equal(normalized[0].country, "Poland");
  assert.equal(normalized[0].query, "steel");
  assert.equal(normalized[1].status, "");
  assert.equal(normalized[1].name, savedTenderViewName({ country: "Netherlands", status: "", query: "" }));

  const saved = upsertSavedTenderView([], { id: "a", name: "", country: "Netherlands", status: "open", query: "" });
  assert.equal(saved.length, 1);
  assert.equal(saved[0].name, "Netherlands · Open");
  const replaced = upsertSavedTenderView(saved, { id: "b", name: "Dutch open", country: "Netherlands", status: "open", query: "" });
  assert.equal(replaced.length, 1);
  assert.equal(replaced[0].id, "b");
  assert.equal(replaced[0].name, "Dutch open");
  assert.deepEqual(JSON.parse(JSON.stringify(removeSavedTenderView(replaced, "b"))), []);
});

test("Tender digest buckets share public country/category options and open-notice rules", () => {
  const tenders = blogPosts.filter((post) => post.kind === "tender");
  const expectedCountries = [...new Set(tenders.map((post) => post.tender.country))].sort((a, b) => a.localeCompare(b, "en"));
  const expectedCategories = [...new Set(tenders.map((post) => post.tender.category))].sort((a, b) => a.localeCompare(b, "en"));
  const options = tenderBucketOptions(blogPosts);
  assert.deepEqual(JSON.parse(JSON.stringify(options.countries)), expectedCountries);
  assert.deepEqual(JSON.parse(JSON.stringify(options.categories)), expectedCategories);
  for (const country of ["Germany", "Netherlands", "Poland"]) {
    assert.ok(options.countries.includes(country), `includes sample country ${country}`);
  }
  for (const category of ["Inspection services", "Port equipment", "Structural steel"]) {
    assert.ok(options.categories.includes(category), `includes sample category ${category}`);
  }

  const defaults = normalizeTenderBucketPreferences({});
  assert.deepEqual(JSON.parse(JSON.stringify(defaults)), {
    country: "",
    category: "",
    deadline: "all",
    frequency: "weekly",
  });
  const selected = normalizeTenderBucketPreferences({
    country: "Netherlands",
    category: "Port equipment",
    deadline: "90d",
    frequency: "weekly",
  });
  assert.deepEqual(JSON.parse(JSON.stringify(selected)), {
    country: "Netherlands",
    category: "Port equipment",
    deadline: "90d",
    frequency: "weekly",
  });
  assert.equal(tenderDigestSourcePath(selected), "/tenders/radar/weekly/Netherlands/Port%20equipment/90d");
  assert.equal(normalizeTenderBucketPreferences({ deadline: "7d" }), null);
  assert.equal(normalizeTenderBucketPreferences({ frequency: "daily" }), null);

  const open = tenders.find((post) => post.slug === "sample-tender-port-terminal-crane-prequalification");
  assert.ok(open);
  const demoted = tenders.filter((post) => post.tender.status !== "open");
  const now = new Date("2026-12-20T00:00:00Z");
  assert.equal(tenderMatchesBucket(open.tender, defaults, now), true);
  assert.equal(tenderMatchesBucket(open.tender, { ...defaults, deadline: "90d" }, now), true);
  assert.equal(tenderMatchesBucket(open.tender, { ...defaults, deadline: "60d" }, now), false);
  for (const post of demoted) assert.equal(tenderMatchesBucket(post.tender, defaults, now), false);
});

test("C-tier pages are noindex 200-ready while A/B pages stay indexable with preserved canonicals", async () => {
  const sampleA = blogPosts.find((post) => post.tier === "A");
  const sampleB = blogPosts.find((post) => post.tier === "B");
  const sampleC = blogPosts.find((post) => post.tier === "C");
  for (const [post, expectedIndex] of [[sampleA, true], [sampleB, true], [sampleC, false]]) {
    const metadata = await articlePage.generateMetadata({ params: Promise.resolve({ slug: post.slug }) });
    assert.equal(metadata.robots.index, expectedIndex);
    assert.equal(metadata.robots.follow, true);
    assert.equal(metadata.alternates.canonical, `https://www.sourcerating.com/blog/${post.slug}`);
  }
});

test("the Insights sitemap keeps all indexable articles and excludes all non-indexable URLs", () => {
  const entries = sitemap();
  const urls = new Set(entries.map((entry) => entry.url));
  const blogUrls = entries.filter((entry) => entry.url.includes("/blog/")).map((entry) => entry.url);
  assert.equal(blogUrls.length, indexableBlogPosts.length);
  for (const post of indexableBlogPosts) {
    assert.ok(urls.has(`https://www.sourcerating.com/blog/${post.slug}`), `${post.slug} in sitemap`);
  }
  for (const post of blogPosts.filter((item) => !item.inSitemap)) {
    assert.ok(!urls.has(`https://www.sourcerating.com/blog/${post.slug}`), `${post.slug} excluded from sitemap`);
  }
});

test("InsightCtaSlot keeps published pages to at most three quiet, source-tagged Studio routes", () => {
  assert.equal(MAX_INSIGHT_SLOTS, 3);
  const post = blogPosts.find((item) => item.tier === "A" && item.kind === "guide");
  assert.ok(post);
  const plan = planInsightSlots(post);
  assert.equal(plan.slots.length, 3);
  assert.deepEqual([...plan.slots.map((slot) => slot.placement)], ["inline", "aside", "footer"]);
  assert.equal(typeof plan.inlineAfterBlock, "number");
  assert.equal(post.articleBody[plan.inlineAfterBlock].type, "paragraph");

  const html = plan.slots.map((slot) => renderToStaticMarkup(React.createElement(InsightCtaSlot, slot))).join("");
  assert.equal((html.match(/data-insight-slot="/g) || []).length, 3);
  assert.match(html, /data-insight-slot="inline" data-slot-kind="guide"/);
  assert.match(html, /data-insight-slot="aside" data-slot-kind="guide" data-slot-action="inquiry" data-insight-cta="inspection"/);
  assert.match(html, /data-insight-slot="footer" data-slot-kind="guide"/);
  assert.match(html, /href="\/studio\/en\/v2\?from=guide&amp;slot=inline&amp;topic=Quality%20%26%20Inspection"/);
  assert.match(html, /href="\/studio\/en\/v2\?from=guide&amp;slot=footer&amp;topic=Quality%20%26%20Inspection"/);
  assert.ok(html.includes(`href="${post.cta.href}"`));
  assert.ok(html.includes('href="/pricing"'));
  assert.ok(html.includes(post.cta.heading));
  assert.equal(insightStudioHref("news", "footer", "Policy & Customs"), "/studio/en/v2?from=news&slot=footer&topic=Policy%20%26%20Customs");
});

test("GUIDE and NEWS get a light inline route; TENDER and archived content stay quiet", () => {
  const base = blogPosts.find((item) => item.tier === "A" && item.kind === "guide");
  assert.ok(base);
  const guide = { ...base, kind: "guide" };
  const news = { ...base, kind: "news" };
  const tender = { ...base, kind: "tender" };
  assert.deepEqual([...planInsightSlots(guide).slots.map((slot) => slot.placement)], ["inline", "aside", "footer"]);
  assert.deepEqual([...planInsightSlots(news).slots.map((slot) => slot.placement)], ["inline", "aside", "footer"]);
  assert.deepEqual([...planInsightSlots(tender).slots.map((slot) => slot.placement)], ["aside", "footer"]);
  assert.equal(renderToStaticMarkup(React.createElement(InsightCtaSlot, { placement: "inline", kind: "tender", topic: base.topic })), "");

  const archived = { ...tender, archived: true, cta: undefined };
  assert.equal(planInsightSlots(archived).slots.length, 0);
  for (const placement of ["inline", "aside", "footer"]) {
    assert.equal(renderToStaticMarkup(React.createElement(InsightCtaSlot, { placement, kind: "tender", topic: base.topic, archived: true })), "");
  }

  const newsFallback = renderToStaticMarkup(React.createElement(InsightCtaSlot, { placement: "aside", kind: "news", topic: "Policy & Customs" }));
  assert.match(newsFallback, /data-slot-action="risk-screen"/);
  assert.ok(newsFallback.includes('href="/risk-screen"'));
  const tenderFallback = renderToStaticMarkup(React.createElement(InsightCtaSlot, { placement: "aside", kind: "tender", topic: "Packaging & Logistics" }));
  assert.match(tenderFallback, /data-slot-action="inquiry"/);
  assert.ok(tenderFallback.includes('href="/contact"'));
  const guideFallback = renderToStaticMarkup(React.createElement(InsightCtaSlot, { placement: "aside", kind: "guide", topic: "Markets" }));
  assert.match(guideFallback, /data-slot-action="subscribe"/);
  assert.ok(guideFallback.includes('href="#newsletter"'));
});

test("published article pages mount three slots in order; C-tier pages mount none", async () => {
  const sampleA = blogPosts.find((post) => post.tier === "A" && post.kind === "guide");
  const sampleC = blogPosts.find((post) => post.tier === "C");
  assert.ok(sampleA && sampleC);

  const treeA = await articlePage.default({ params: Promise.resolve({ slug: sampleA.slug }) });
  const slotNodesA = descendants(treeA).filter((node) => node.type === InsightCtaSlot);
  assert.equal(slotNodesA.length, 3);
  assert.deepEqual([...slotNodesA.map((node) => node.props.placement)].sort(), ["aside", "footer", "inline"]);
  const articleNode = descendants(treeA).find((node) => node.type === "article");
  assert.equal(articleNode?.props["data-insight-kind"], "guide");

  const treeC = await articlePage.default({ params: Promise.resolve({ slug: sampleC.slug }) });
  assert.equal(descendants(treeC).filter((node) => node.type === InsightCtaSlot).length, 0);
  assert.equal(descendants(treeC).filter((node) => node.type === TenderSummaryCard).length, 0);
});

test("tender detail pages omit hero photos and render compact icon badge, source, deadline and official link", async () => {
  const open = blogPosts.find((post) => post.slug === "sample-tender-port-terminal-crane-prequalification");
  const closed = blogPosts.find((post) => post.slug === "sample-tender-structural-steel-fabrication-package");
  const external = blogPosts.find((post) => post.slug === "tender-ted-eu-880491-2026");
  const guide = blogPosts.find((post) => post.tier === "A" && post.kind === "guide");
  assert.ok(open && closed && external && guide);

  assert.equal(tenderDaysRemaining("2027-02-28", new Date("2026-12-21T00:00:00Z")), 69);
  assert.equal(tenderDeadlineLabel(open.tender, new Date("2026-12-21T00:00:00Z")), "69 days left");
  assert.equal(tenderDeadlineLabel(open.tender, new Date("2027-02-28T00:00:00Z")), "Closes today");
  assert.equal(tenderDeadlineLabel(open.tender, new Date("2027-02-27T00:00:00Z")), "1 day left");
  assert.equal(tenderDeadlineLabel(closed.tender, new Date("2026-12-21T00:00:00Z")), "Deadline passed (67d ago)");

  const openTree = await articlePage.default({ params: Promise.resolve({ slug: open.slug }) });
  assert.equal(descendants(openTree).filter((node) => node.type === TenderSummaryCard).length, 1);
  assert.equal(descendants(openTree).filter((node) => node.type === "figure").length, 0, "tender detail omits hero photo figure");

  const openPageHtml = renderToStaticMarkup(openTree);
  assert.doesNotMatch(openPageHtml, /ins-hero/, "sample tender detail page must not render ins-hero");
  assert.doesNotMatch(openPageHtml, /ddp-importer-record-port-crane-desktop\.jpg/, "sample tender detail page must not render or reference stock cover photo");
  assert.match(openPageHtml, /data-tender-icon="port-logistics"/);
  assert.match(openPageHtml, /ins-tender-icon-detail/);
  assert.match(openPageHtml, /data-tender-source="sample">Local sample</);
  assert.match(openPageHtml, /Local sample/);

  const openMeta = await articlePage.generateMetadata({ params: Promise.resolve({ slug: open.slug }) });
  assert.equal(openMeta.openGraph.images[0].url, "/brand/og-default.png");

  const externalTree = await articlePage.default({ params: Promise.resolve({ slug: external.slug }) });
  const externalPageHtml = renderToStaticMarkup(externalTree);
  assert.doesNotMatch(externalPageHtml, /ins-hero/, "daily tender detail page must not render ins-hero");
  assert.doesNotMatch(externalPageHtml, /due-diligence-factory-workshop-machinery-desktop\.webp/, "daily tender detail page must not render or reference stock cover photo");
  assert.match(externalPageHtml, /data-tender-icon="fire-rescue"/);
  assert.match(externalPageHtml, /data-tender-source="ted-eu">TED-EU</);
  assert.match(externalPageHtml, /href="https:\/\/ted\.europa\.eu\/en\/notice\/-\/detail\/880491-2026"/);
  assert.match(externalPageHtml, /Official notice/);

  const guideTree = await articlePage.default({ params: Promise.resolve({ slug: guide.slug }) });
  assert.equal(descendants(guideTree).filter((node) => node.type === "figure" && String(node.props?.className || "").includes("ins-hero")).length, 1, "regular guide keeps its hero cover figure");

  const openHtml = renderToStaticMarkup(React.createElement(TenderSummaryCard, {
    tender: open.tender,
    canonicalUrl: `https://www.sourcerating.com/blog/${open.slug}`,
    initialIsoDate: "2026-12-21",
  }));
  for (const text of [
    "data-tender-summary",
    open.tender.tender_id,
    "Open",
    open.tender.country,
    open.tender.category,
    "Nov 20, 2026",
    "Feb 28, 2027",
    "69 days left",
    open.tender.source,
    open.tender.buyer,
  ]) {
    assert.ok(openHtml.includes(text), `open TenderSummaryCard includes ${text}`);
  }
  assert.doesNotMatch(openHtml, /href="https:\/\/www\.sourcerating\.com\/blog\/sample-tender-port-terminal-crane-prequalification"/);

  const closedHtml = renderToStaticMarkup(React.createElement(TenderSummaryCard, {
    tender: closed.tender,
    canonicalUrl: `https://www.sourcerating.com/blog/${closed.slug}`,
    initialIsoDate: "2026-12-21",
  }));
  assert.match(closedHtml, /Deadline passed \(67d ago\)/);
  assert.match(closedHtml, /data-tender-status="closed"/);
});

test("incremental migration preserves baseline overrides and supports new default-B articles", () => {
  const rawPosts = loadRawPosts();
  assert.deepEqual(buildBlueprint(rawPosts), blueprint);

  const template = rawPosts.find((post) => post.slug === "aql-pre-shipment-inspection-sampling-guide") ?? rawPosts[0];
  const synthetic = JSON.parse(JSON.stringify(template));
  Object.assign(synthetic, {
    slug: "eu-battery-passport-2027-incremental-check",
    title: "EU Battery Passport 2027: Pre-Shipment Inspection Checklist for Industrial Buyers",
    seoTitle: undefined,
    excerpt: "A synthetic incremental test article for the Insights migration.",
    date: "2026-12-17",
    dateModified: undefined,
    category: "Compliance & Inspection",
    readTime: "1 min read",
    sections: [],
    articleBody: [{ type: "paragraph", text: "EU Battery Passport 2027 pre-shipment inspection and compliance evidence." }],
    photoSections: [],
    insights: undefined,
  });
  delete synthetic.coverImage.mobileSrc;
  delete synthetic.coverImage.mobileWidth;
  delete synthetic.coverImage.mobileHeight;

  const grown = buildBlueprint([...rawPosts, synthetic]);
  const added = grown.articles.find((article) => article.slug === synthetic.slug);
  assert.equal(grown.summary.total, rawPosts.length + 1);
  assert.equal(added.topic, "Quality & Inspection");
  assert.equal(added.tier, "B");
  assert.equal(added.format, "buyer-guide");
  assert.equal(added.indexable, true);
  assert.equal(added.inFeed, true);
  assert.equal(added.inSitemap, true);
  assert.equal(added.cta.type, "inspection");
  assert.equal(added.mobileCover.src, synthetic.coverImage.src);
  assert.equal(added.dateModified, "2026-12-17");
  assert.match(added.readTime, /^[1-9]\d* min read$/);
  assert.equal(added.canonicalPath, `/blog/${synthetic.slug}`);

  const explicit = buildBlueprint([...rawPosts, synthetic], {
    [synthetic.slug]: {
      topic: "Policy & Customs",
      tier: "A",
      format: "checklist",
      author: "SourceRating Editorial",
    },
  });
  const explicitEntry = explicit.articles.find((article) => article.slug === synthetic.slug);
  assert.equal(explicitEntry.topic, "Policy & Customs");
  assert.equal(explicitEntry.tier, "A");
  assert.equal(explicitEntry.format, "checklist");
  assert.equal(explicitEntry.author, "SourceRating Editorial");
  assert.equal(explicitEntry.cta.type, "risk-screen");

  const news = buildBlueprint([...rawPosts, synthetic], {
    [synthetic.slug]: { topic: "Policy & Customs", tier: "A", kind: "news" },
  });
  const newsEntry = news.articles.find((article) => article.slug === synthetic.slug);
  assert.equal(newsEntry.kind, "news");
  assert.equal(newsEntry.archived, undefined);

  const tenderMeta = {
    tender_id: "SR-TND-2027-099",
    source: "SR Insight local static sample",
    title: synthetic.title,
    buyer: "Sample Test Buyer",
    country: "Thailand",
    category: "Packaging",
    publish_date: "2026-12-17",
    deadline: "2027-01-15",
    status: "open",
    source_url: `https://www.sourcerating.com/blog/${synthetic.slug}`,
    dedup_hash: "a".repeat(64),
  };
  const openTender = buildBlueprint([...rawPosts, synthetic], {
    [synthetic.slug]: { topic: "Packaging & Logistics", tier: "B", kind: "tender", tender: tenderMeta },
  });
  const openTenderEntry = openTender.articles.find((article) => article.slug === synthetic.slug);
  assert.equal(openTenderEntry.kind, "tender");
  assert.equal(openTenderEntry.tier, "B");
  assert.equal(openTenderEntry.indexable, true);
  assert.equal(openTenderEntry.cta.type, "inspection");

  const closedTender = buildBlueprint([...rawPosts, synthetic], {
    [synthetic.slug]: { topic: "Packaging & Logistics", tier: "B", kind: "tender", tender: { ...tenderMeta, status: "closed" } },
  });
  const closedTenderEntry = closedTender.articles.find((article) => article.slug === synthetic.slug);
  assert.equal(closedTenderEntry.kind, "tender");
  assert.equal(closedTenderEntry.tier, "C");
  assert.equal(closedTenderEntry.archived, true);
  assert.equal(closedTenderEntry.indexable, false);
  assert.equal(closedTenderEntry.inFeed, false);
  assert.equal(closedTenderEntry.inSitemap, false);
  assert.equal(closedTenderEntry.cta, null);

  const hidden = buildBlueprint([...rawPosts, synthetic], {
    [synthetic.slug]: { tier: "C" },
  });
  const hiddenEntry = hidden.articles.find((article) => article.slug === synthetic.slug);
  assert.equal(hiddenEntry.tier, "C");
  assert.equal(hiddenEntry.indexable, false);
  assert.equal(hiddenEntry.inFeed, false);
  assert.equal(hiddenEntry.inSitemap, false);
  assert.equal(hiddenEntry.cta, null);

  const protectedBaseline = buildBlueprint(rawPosts, {
    "aql-pre-shipment-inspection-sampling-guide": { topic: "Markets", tier: "C", format: "case-note" },
  });
  const baselineAql = protectedBaseline.articles.find((article) => article.slug === "aql-pre-shipment-inspection-sampling-guide");
  assert.equal(baselineAql.tier, "A");
  assert.equal(baselineAql.topic, "Quality & Inspection");
  assert.equal(baselineAql.format, "field-note");
  assert.equal(baselineAql.indexable, true);
  assert.equal(baselineAql.cta.type, "inspection");

  assert.throws(
    () => buildBlueprint([...rawPosts, synthetic], { [synthetic.slug]: { kind: "sponsored" } }),
    /Allowed kinds: guide, news, tender/,
  );
});

test("incremental migration fails closed and lists all 8 topics when a new category is unrecognized", () => {
  const rawPosts = loadRawPosts();
  const template = rawPosts.find((post) => post.slug === "aql-pre-shipment-inspection-sampling-guide") ?? rawPosts[0];
  const unknown = JSON.parse(JSON.stringify(template));
  Object.assign(unknown, {
    slug: "office-lunch-menu-guidance",
    title: "Quarterly Office Lunch Menu Guidance",
    category: "Miscellaneous Notes",
    sections: [],
    articleBody: [{ type: "paragraph", text: "This topic does not fit the sourcing taxonomy." }],
    photoSections: [],
    insights: undefined,
  });
  assert.throws(
    () => buildBlueprint([...rawPosts, unknown]),
    /Allowed topics: Supplier & Factory, Production & Products, Quality & Inspection, Pricing & Negotiation, Packaging & Logistics, Policy & Customs, Contracts & Payment, Markets/,
  );
});
