import assert from "node:assert/strict";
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
const { InsightCta } = load("src/components/editorial/InsightCta.tsx");
const articlePage = load("src/app/blog/[slug]/page.tsx");
const sitemap = load("src/app/sitemap.ts").default;
const { feedPageCount } = load("src/lib/article-feed-params.ts");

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

test("the bottom CTA component renders the themed inquiry link and pricing secondary link", () => {
  const post = blogPosts.find((item) => item.tier === "A");
  const html = renderToStaticMarkup(React.createElement(InsightCta, { cta: post.cta }));
  assert.match(html, /data-insight-cta="(factory-audit|inspection|risk-screen|quote)"/);
  assert.ok(html.includes(`href="${post.cta.href}"`));
  assert.ok(html.includes('href="/pricing"'));
  assert.ok(html.includes(post.cta.label));
  assert.equal(renderToStaticMarkup(React.createElement(InsightCta, {})), "");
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
