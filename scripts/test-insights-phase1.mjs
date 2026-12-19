import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import { test } from "node:test";
import ts from "typescript";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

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

test("Phase 1 migration blueprint covers all 63 articles with 15 A, 39 B and 9 C", () => {
  assert.equal(blogPosts.length, 63);
  assert.equal(new Set(blogPosts.map((post) => post.slug)).size, 63);
  assert.equal(indexableBlogPosts.length, 54);
  assert.equal(blogPosts.filter((post) => post.tier === "A").length, 15);
  assert.equal(blogPosts.filter((post) => post.tier === "B").length, 39);
  assert.equal(blogPosts.filter((post) => post.tier === "C").length, 9);
  assert.equal(blueprint.schemaVersion, 1);
  assert.equal(blueprint.summary.total, 63);
  assert.equal(blueprint.summary.indexable, 54);
  assert.equal(blueprint.summary.noindex, 9);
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
    assert.equal(post.author, "James Cheng");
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
      assert.ok(post.cta.href === "/contact" || post.cta.href === "/risk-screen");
      assert.equal(post.cta.secondaryHref, "/pricing");
    }
    assert.equal(getBlogPost(post.slug)?.slug, post.slug);
  }
});

test("the public feed shows 54 articles across 8 working topics and hides C-tier posts", () => {
  const allCards = [];
  for (let page = 1; page <= 6; page++) {
    const html = renderToStaticMarkup(React.createElement(ArticleFeed, { posts: blogPosts, page: String(page) }));
    const cards = [...html.matchAll(/href="\/blog\/([^"]+)"/g)].map((match) => match[1]);
    allCards.push(...cards);
    assert.match(html, new RegExp(`Page ${page} of 6`));
  }
  assert.equal(allCards.length, 54);
  assert.equal(new Set(allCards).size, 54);
  assert.deepEqual(new Set(allCards), new Set(indexableBlogPosts.map((post) => post.slug)));
  for (const post of blogPosts.filter((item) => item.tier === "C")) {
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

test("the Insights sitemap keeps all 54 A/B articles and excludes all 9 C-tier URLs", () => {
  const entries = sitemap();
  const urls = new Set(entries.map((entry) => entry.url));
  const blogUrls = entries.filter((entry) => entry.url.includes("/blog/")).map((entry) => entry.url);
  assert.equal(blogUrls.length, 54);
  for (const post of indexableBlogPosts) {
    assert.ok(urls.has(`https://www.sourcerating.com/blog/${post.slug}`), `${post.slug} in sitemap`);
  }
  for (const post of blogPosts.filter((item) => item.tier === "C")) {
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
