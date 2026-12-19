#!/usr/bin/env node
/**
 * Deterministic Phase 1 migration for the registered Insight library.
 *
 * Reads the current registry without applying the Phase 1 adapter, normalizes
 * all 63 records into the Insights taxonomy and writes the committed blueprint
 * consumed by src/lib/insights-schema.ts.
 *
 * Usage:
 *   node scripts/migrate-insights-phase1.mjs
 *   node scripts/migrate-insights-phase1.mjs --check
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUTPUT = path.join(ROOT, "src/content/blog/insights-phase1.json");

export const INSIGHT_TOPICS = [
  "Supplier & Factory",
  "Production & Products",
  "Quality & Inspection",
  "Pricing & Negotiation",
  "Packaging & Logistics",
  "Policy & Customs",
  "Contracts & Payment",
  "Markets",
];

const TOPIC_GROUPS = {
  "Supplier & Factory": [
    "supplier-penetration-due-diligence-showroom-factory-guide",
    "ai-found-chinese-steel-fabricator-do-you-need-agent",
    "cross-border-procurement-supply-chain-full-spectrum-guide",
    "purchase-order-factory-invoice-trader-seller-entity-check",
    "sample-approved-production-site-changed",
    "iso-9001-certificate-factory-scope",
    "polyurethane-screen-panels-china-vs-local",
    "cement-baghouse-filter-bags-china-vs-local",
    "procurement-handover-decision-record-checklist",
    "verify-chinese-steel-structure-supplier-before-deposit",
    "china-precast-concrete-supplier-verification",
    "steel-structure-factory-audit-china",
  ],
  "Production & Products": [
    "the-steel-is-fabricated-why-wont-the-galvanizer-accept-it",
    "china-steel-structures-bolted-joint-requirements",
    "supplier-equivalent-material-performance-condition-interface",
    "technical-sourcing-brief-before-rfq",
    "procurement-submittal-status-fabrication-release",
  ],
  "Quality & Inspection": [
    "aql-pre-shipment-inspection-sampling-guide",
    "industrial-machinery-fat-sat-electrical-safety-buyer-guide",
    "overseas-valves-forgings-itp-en10204-inspection-guide",
    "certificate-of-conformance-mill-sheet-traceability-port-rejection",
    "inspection-report-not-inspected-not-available",
    "weld-photo-not-joint-release-evidence",
    "calibration-sticker-measurement-tolerance",
    "salt-spray-hours-not-service-life",
    "accredited-laboratory-specific-test-scope",
    "xrf-316l-carbon-verification",
    "accepted-sampling-lot-not-zero-defects",
    "hot-dip-galvanized-steel-china-astm-a123-inspection",
    "supplier-document-handover-data-book-checklist",
    "how-to-verify-mill-test-certificates-and-heat-number-traceability-before-steel-shipment",
    "pre-shipment-inspection-engineering-materials",
  ],
  "Pricing & Negotiation": [
    "approved-sample-production-process-change-volume-price",
    "steel-mep-quotation-scope-exclusions-checklist",
    "supplier-quotation-drawing-revision-control",
    "specification-change-during-sourcing-requote-checklist",
    "expired-supplier-quotation-revalidation-checklist",
    "compare-industrial-supplier-quotes-like-for-like",
  ],
  "Packaging & Logistics": [
    "flat-rack-oog-sea-freight-lashing-imo-css-code-package-limitation",
    "cif-shipping-quote-destination-cisf-fee-trap-icc-cargo-insurance",
    "maersk-mediterranean-pss-heavy-load-vgm-november-2026",
    "maersk-asia-middle-east-peak-season-surcharge-buyer-guide",
    "electronic-bill-of-lading-cargo-release-buyer-checklist",
    "container-condensation-desiccant-limits",
    "plywood-crate-solid-wood-skids-ispm15",
    "packing-list-weight-container-vgm",
  ],
  "Policy & Customs": [
    "third-country-assembly-certificate-of-origin-eapa-substantial-transformation-guide",
    "ddp-importer-of-record-customs-clearance-buyer-guide",
    "eu-forced-labour-regulation-industrial-supplier-evidence-2027",
    "eu-cbam-steel-supplier-emissions-data-2026",
    "ddp-quote-importer-of-record-duty-tax-responsibility",
    "supplier-hs-code-destination-import-classification",
    "epd-carbon-comparison-functional-unit-boundary",
  ],
  "Contracts & Payment": [
    "cross-border-cargo-rejection-customs-repair-goods-bonded-zone-rework",
    "business-email-compromise-bec-wire-fraud-cross-border-procurement",
    "letter-of-credit-soft-clauses-ucp-600-discrepancy-risk-guide",
    "nnn-agreement-china-manufacturing-tooling-bailment-ip-guide",
    "advance-payment-guarantee-performance-bond-urdg-758-buyer-guide",
    "supplier-bank-account-change-independent-verification",
    "mold-quotation-ownership-storage-transfer",
    "procurement-dispute-evidence-pack",
  ],
  Markets: [
    "spot-freight-index-supplier-freight-included-quote",
    "can-chinese-galvanized-steel-coil-compete-in-guatemala",
  ],
};

const A_SLUGS = new Set([
  "aql-pre-shipment-inspection-sampling-guide",
  "business-email-compromise-bec-wire-fraud-cross-border-procurement",
  "industrial-machinery-fat-sat-electrical-safety-buyer-guide",
  "supplier-penetration-due-diligence-showroom-factory-guide",
  "overseas-valves-forgings-itp-en10204-inspection-guide",
  "cross-border-procurement-supply-chain-full-spectrum-guide",
  "purchase-order-factory-invoice-trader-seller-entity-check",
  "supplier-bank-account-change-independent-verification",
  "iso-9001-certificate-factory-scope",
  "accepted-sampling-lot-not-zero-defects",
  "how-to-verify-mill-test-certificates-and-heat-number-traceability-before-steel-shipment",
  "verify-chinese-steel-structure-supplier-before-deposit",
  "china-precast-concrete-supplier-verification",
  "steel-structure-factory-audit-china",
  "pre-shipment-inspection-engineering-materials",
]);

const C_SLUGS = new Set([
  "maersk-mediterranean-pss-heavy-load-vgm-november-2026",
  "maersk-asia-middle-east-peak-season-surcharge-buyer-guide",
  "ddp-quote-importer-of-record-duty-tax-responsibility",
  "container-condensation-desiccant-limits",
  "spot-freight-index-supplier-freight-included-quote",
  "plywood-crate-solid-wood-skids-ispm15",
  "packing-list-weight-container-vgm",
  "supplier-hs-code-destination-import-classification",
  "epd-carbon-comparison-functional-unit-boundary",
]);

const PLAYBOOK_SLUGS = new Set([
  "cross-border-procurement-supply-chain-full-spectrum-guide",
  "supplier-penetration-due-diligence-showroom-factory-guide",
  "how-to-verify-mill-test-certificates-and-heat-number-traceability-before-steel-shipment",
  "verify-chinese-steel-structure-supplier-before-deposit",
  "steel-structure-factory-audit-china",
]);

const CHECKLIST_SLUGS = new Set([
  "steel-mep-quotation-scope-exclusions-checklist",
  "supplier-quotation-drawing-revision-control",
  "procurement-handover-decision-record-checklist",
  "technical-sourcing-brief-before-rfq",
  "procurement-dispute-evidence-pack",
  "specification-change-during-sourcing-requote-checklist",
  "supplier-document-handover-data-book-checklist",
  "expired-supplier-quotation-revalidation-checklist",
  "procurement-submittal-status-fabrication-release",
  "compare-industrial-supplier-quotes-like-for-like",
]);

const CASE_NOTE_SLUGS = new Set([
  "can-chinese-galvanized-steel-coil-compete-in-guatemala",
  "polyurethane-screen-panels-china-vs-local",
  "cement-baghouse-filter-bags-china-vs-local",
]);

const CTA_BY_TOPIC = {
  "Supplier & Factory": {
    type: "factory-audit",
    heading: "Need a factory audit or supplier verification?",
    body: "Send the supplier, product category and current order stage. We will recommend a practical factory-audit or pre-deposit verification scope.",
    label: "Request a supplier check",
    href: "/contact",
    secondaryLabel: "See service scope and fees",
    secondaryHref: "/pricing",
  },
  "Production & Products": {
    type: "risk-screen",
    heading: "Checking a supplier or production claim?",
    body: "Start with one supplier and one concrete concern. A free first-pass risk screen helps decide what evidence to request next.",
    label: "Run a free risk screen",
    href: "/risk-screen",
    secondaryLabel: "See service scope and fees",
    secondaryHref: "/pricing",
  },
  "Quality & Inspection": {
    type: "inspection",
    heading: "Ready to define an inspection scope?",
    body: "Share the product, drawings or acceptance criteria and release stage. We will outline the pre-shipment or document checks that fit the order.",
    label: "Request an inspection",
    href: "/contact",
    secondaryLabel: "See service scope and fees",
    secondaryHref: "/pricing",
  },
  "Pricing & Negotiation": {
    type: "quote",
    heading: "Need a second opinion before approving the quote?",
    body: "Send the supplier, product scope and quotation concern. We can help identify missing scope, assumptions or verification points before the order is placed.",
    label: "Request a quote review",
    href: "/contact",
    secondaryLabel: "See service scope and fees",
    secondaryHref: "/pricing",
  },
  "Packaging & Logistics": {
    type: "inspection",
    heading: "Protect the shipment before it leaves the factory.",
    body: "Share the packing, markings, loading and document requirements so the pre-shipment inspection can check the release conditions, not just the product.",
    label: "Discuss a pre-shipment check",
    href: "/contact",
    secondaryLabel: "See service scope and fees",
    secondaryHref: "/pricing",
  },
  "Policy & Customs": {
    type: "risk-screen",
    heading: "Check the trade or compliance question before payment.",
    body: "Start with the supplier and the specific origin, tariff, forced-labour or emissions concern. We will help frame the evidence to request next.",
    label: "Start a supplier risk screen",
    href: "/risk-screen",
    secondaryLabel: "See service scope and fees",
    secondaryHref: "/pricing",
  },
  "Contracts & Payment": {
    type: "risk-screen",
    heading: "Pause and verify before the next payment.",
    body: "Describe the supplier or payment-chain concern. Start with a free first-pass risk screen to identify the identity, document and control gaps that need evidence.",
    label: "Run a free risk screen",
    href: "/risk-screen",
    secondaryLabel: "See service scope and fees",
    secondaryHref: "/pricing",
  },
  Markets: {
    type: "quote",
    heading: "Evaluating a new sourcing market or second source?",
    body: "Send the product, destination and current supplier route. We can help define a practical verification and quotation scope before you commit.",
    label: "Discuss a sourcing scope",
    href: "/contact",
    secondaryLabel: "See service scope and fees",
    secondaryHref: "/pricing",
  },
};

function fail(message) {
  throw new Error(`migrate-insights-phase1: ${message}`);
}

function loadRawPosts() {
  const cache = new Map();
  function load(relativePath) {
    const safePath = path.posix.normalize(relativePath.replaceAll("\\", "/"));
    if (!safePath.startsWith("src/") || safePath.includes("../")) fail(`unexpected module path ${relativePath}`);
    if (cache.has(safePath)) return cache.get(safePath);
    const absolutePath = path.join(ROOT, safePath);
    const source = fs.readFileSync(absolutePath, "utf8");
    const output = ts.transpileModule(source, {
      fileName: safePath,
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
      reportDiagnostics: true,
    });
    const problems = (output.diagnostics ?? []).filter((item) => item.category === ts.DiagnosticCategory.Error);
    if (problems.length) fail(`TypeScript syntax error in ${safePath}`);
    const loaded = { exports: {} };
    cache.set(safePath, loaded.exports);
    function requireLocal(specifier) {
      if (specifier === "@/lib/insights-schema") return { applyInsightsSchema: (post) => post };
      if (!specifier.startsWith("@/")) fail(`unexpected import ${specifier}`);
      const base = `src/${specifier.slice(2)}`;
      if (base.endsWith(".json")) {
        return { default: JSON.parse(fs.readFileSync(path.join(ROOT, base), "utf8")) };
      }
      const candidates = [base, `${base}.ts`, `${base}.tsx`];
      const found = candidates.find((candidate) => fs.existsSync(path.join(ROOT, candidate)));
      if (!found) fail(`cannot resolve ${specifier}`);
      return load(found);
    }
    vm.runInNewContext(output.outputText, {
      module: loaded,
      exports: loaded.exports,
      require: requireLocal,
    }, { filename: safePath, timeout: 5000 });
    return loaded.exports;
  }
  const registry = load("src/data/blog.ts").blogPosts;
  if (!Array.isArray(registry)) fail("blogPosts registry is not an array");
  if (registry.length !== 63) fail(`expected 63 registered articles, found ${registry.length}`);
  return JSON.parse(JSON.stringify(registry));
}

function normalizeDate(value, slug) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(`${value}T00:00:00Z`))) {
    fail(`${slug}: invalid date ${String(value)}`);
  }
  return value;
}

function contentText(post) {
  const parts = [];
  if (post.directAnswer) parts.push(post.directAnswer);
  parts.push(...(post.keyTakeaways || []));
  for (const block of post.articleBody || []) {
    if ("text" in block && block.text) parts.push(block.text);
    if (block.type === "list") parts.push(...block.items);
    if (block.type === "table") {
      parts.push(...block.headers);
      for (const row of block.rows) parts.push(...row);
    }
    if (block.type === "illustration" && block.caption) parts.push(block.caption);
  }
  for (const section of post.sections || []) {
    parts.push(section.heading, section.body, ...(section.bullets || []));
    if (section.callout) parts.push(section.callout.label, section.callout.text);
  }
  for (const group of post.checklist || []) parts.push(group.category, ...group.evidence);
  for (const faq of post.faqs || []) parts.push(faq.question, faq.answer);
  return parts.join(" ");
}

function formatFor(post) {
  if (PLAYBOOK_SLUGS.has(post.slug)) return "playbook";
  if (CHECKLIST_SLUGS.has(post.slug)) return "checklist";
  if (CASE_NOTE_SLUGS.has(post.slug)) return "case-note";
  if (post.category === "Buyer's Field Notes") return "field-note";
  return "buyer-guide";
}

function tierFor(slug) {
  if (A_SLUGS.has(slug)) return "A";
  if (C_SLUGS.has(slug)) return "C";
  return "B";
}

function buildBlueprint(posts) {
  const topicBySlug = new Map();
  for (const [topic, slugs] of Object.entries(TOPIC_GROUPS)) {
    if (!INSIGHT_TOPICS.includes(topic)) fail(`unknown topic group ${topic}`);
    for (const slug of slugs) {
      if (topicBySlug.has(slug)) fail(`duplicate topic assignment for ${slug}`);
      topicBySlug.set(slug, topic);
    }
  }
  const registrySlugs = new Set(posts.map((post) => post.slug));
  for (const slug of [...A_SLUGS, ...C_SLUGS, ...topicBySlug.keys()]) {
    if (!registrySlugs.has(slug)) fail(`migration references unknown slug ${slug}`);
  }
  for (const slug of registrySlugs) {
    if (!topicBySlug.has(slug)) fail(`missing topic assignment for ${slug}`);
  }
  if (A_SLUGS.size !== 15) fail(`expected 15 A-tier articles, found ${A_SLUGS.size}`);
  if (C_SLUGS.size !== 9) fail(`expected 9 C-tier articles, found ${C_SLUGS.size}`);
  for (const slug of A_SLUGS) if (C_SLUGS.has(slug)) fail(`slug both A and C: ${slug}`);

  const articles = posts.map((post) => {
    const topic = topicBySlug.get(post.slug);
    const tier = tierFor(post.slug);
    const cover = post.coverImage;
    if (!cover?.src || !Number.isFinite(cover.width) || !Number.isFinite(cover.height)) {
      fail(`${post.slug}: coverImage is required`);
    }
    const mobileCover = cover.mobileSrc
      ? { src: cover.mobileSrc, width: cover.mobileWidth ?? cover.width, height: cover.mobileHeight ?? cover.height }
      : { src: cover.src, width: cover.width, height: cover.height };
    if (!fs.existsSync(path.join(ROOT, "public", mobileCover.src.slice(1)))) {
      fail(`${post.slug}: missing cover asset ${mobileCover.src}`);
    }
    const words = contentText(post).split(/\s+/).filter(Boolean).length;
    const readTime = `${Math.max(1, Math.ceil(words / 220))} min read`;
    const date = normalizeDate(post.date, post.slug);
    const dateModified = normalizeDate(post.dateModified ?? post.date, post.slug);
    const isIndexable = tier !== "C";
    return {
      slug: post.slug,
      topic,
      format: formatFor(post),
      tier,
      originalCategory: post.category,
      date,
      dateModified,
      readTime,
      author: "James Cheng",
      language: "en",
      canonicalPath: `/blog/${post.slug}`,
      status: isIndexable ? "published" : "noindex",
      indexable: isIndexable,
      inFeed: isIndexable,
      inSitemap: isIndexable,
      mobileCover,
      cta: isIndexable ? CTA_BY_TOPIC[topic] : null,
    };
  });

  const topicCounts = Object.fromEntries(
    INSIGHT_TOPICS.map((topic) => [topic, articles.filter((article) => article.topic === topic).length]),
  );
  for (const topic of INSIGHT_TOPICS) {
    if (topicCounts[topic] === 0) fail(`topic has no articles: ${topic}`);
  }

  return {
    schemaVersion: 1,
    migration: "phase1-insights-unification",
    summary: {
      total: articles.length,
      indexable: articles.filter((article) => article.indexable).length,
      noindex: articles.filter((article) => !article.indexable).length,
      tiers: {
        A: articles.filter((article) => article.tier === "A").length,
        B: articles.filter((article) => article.tier === "B").length,
        C: articles.filter((article) => article.tier === "C").length,
      },
      topics: topicCounts,
    },
    articles,
  };
}

const blueprint = buildBlueprint(loadRawPosts());
const serialized = `${JSON.stringify(blueprint, null, 2)}\n`;
const checkOnly = process.argv.includes("--check");

if (checkOnly) {
  const current = fs.existsSync(OUTPUT) ? fs.readFileSync(OUTPUT, "utf8") : "";
  if (current !== serialized) fail("insights-phase1.json is out of date; run npm run migrate:insights");
  console.log(`migrate-insights-phase1: up to date (${blueprint.summary.total} articles, ${blueprint.summary.indexable} indexable, ${blueprint.summary.noindex} noindex)`);
} else {
  fs.writeFileSync(OUTPUT, serialized, "utf8");
  console.log(`migrate-insights-phase1: wrote ${path.relative(ROOT, OUTPUT)} (${blueprint.summary.total} articles, ${blueprint.summary.indexable} indexable, ${blueprint.summary.noindex} noindex)`);
  console.log(`migrate-insights-phase1: tiers A=${blueprint.summary.tiers.A} B=${blueprint.summary.tiers.B} C=${blueprint.summary.tiers.C}; topics=${INSIGHT_TOPICS.length}`);
}
