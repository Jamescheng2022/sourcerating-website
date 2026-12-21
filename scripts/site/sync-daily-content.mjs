#!/usr/bin/env node
/**
 * Idempotent daily content & Tender Radar ingestion, deduplication,
 * expiration demotion, validation and receipt generator for SourceRating.
 *
 * Reads (when present and mounted/configured):
 *   - Tender Radar inbox: <tenderInbox>/<YYYY-MM-DD>/tenders.jsonl
 *   - Editorial inbox:    <editorialInbox>/<YYYY-MM-DD>/{editorial.json,posts.json,*.json}
 *
 * Guarantees:
 *   - Safe skip when inbox or daily file is missing (keeps previous repo state).
 *   - Strict schema & SHA-256 dedup_hash validation (reusing src/lib/tenders.ts).
 *   - Deduplication against all existing repository posts/tenders.
 *   - Expiration demotion (open -> closed, and -> archived after archiveAfterDays)
 *     so rebuilds emit noindex, drop CTAs, and remove expired items from sitemap.xml.
 *   - Preserves the 63-article baseline and never edits sample-tenders.ts.
 *   - Supports --dry-run (zero mutations to repo content stores or blueprint).
 *   - Writes a structured JSON receipt summarizing every decision.
 */
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { tenderDedupPreimage, validateTenderMeta } from "../../src/lib/tenders.ts";
import { INSIGHT_TOPICS, loadRawPosts } from "../migrate-insights-phase1.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "..", "..");
const PUBLIC_DIR = join(repoRoot, "public");
const DEFAULT_DAILY_TENDERS = join(repoRoot, "src", "content", "tenders", "daily-tenders.json");
const DEFAULT_DAILY_EDITORIAL = join(repoRoot, "src", "content", "blog", "daily-editorial.json");
const DEFAULT_BLUEPRINT = join(repoRoot, "src", "content", "blog", "insights-phase1.json");
const DEFAULT_RECEIPTS_DIR = join(repoRoot, "cloudflare", "site-prod", "receipts");
const DEFAULT_TENDER_INBOX_CANDIDATES = [
  "G:\\My Drive\\SR_Tender_Inbox",
  "G:\\Shared drives\\SR_Tender_Inbox",
];
const DEFAULT_EDITORIAL_INBOX_CANDIDATES = [
  "G:\\My Drive\\sourcerating-editorial",
  "G:\\Shared drives\\sourcerating-editorial",
];
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const ALLOWED_TIERS = new Set(["A", "B", "C"]);
const ALLOWED_FORMATS = new Set(["buyer-guide", "field-note", "checklist", "playbook", "case-note"]);

// Verified local photographs already committed in public/images/blog/.
// Used only when a raw TenderMeta JSONL record omits coverImage, and always labeled illustrative.
const TENDER_ILLUSTRATIVE_COVERS = {
  machinery: {
    src: "/images/blog/due-diligence-factory-workshop-machinery-desktop.webp",
    mobileSrc: "/images/blog/due-diligence-factory-workshop-machinery-mobile.webp",
    width: 960,
    height: 540,
    mobileWidth: 330,
    mobileHeight: 186,
    alt: "Industrial manufacturing shop floor with workers operating heavy equipment and machinery",
    caption: "Illustrative workshop machinery scene for an SR Insight Tender Radar summary (Photo: Shixart1985, Wikimedia Commons, CC BY 2.0); not a photograph of a specific buyer, project or procurement site.",
  },
  steel: {
    src: "/images/blog/bolted-joint-bridge-structural-steel-desktop.jpg",
    mobileSrc: "/images/blog/bolted-joint-bridge-structural-steel-mobile.jpg",
    width: 1200,
    height: 800,
    mobileWidth: 600,
    mobileHeight: 400,
    alt: "Bolted structural steel bridge connection for an industrial tender summary",
    caption: "Illustrative structural-steel connection for an SR Insight Tender Radar summary (Photo: Thermos, Wikimedia Commons, CC BY-SA 3.0); not a photograph of a specific buyer, project or procurement site.",
  },
  lab: {
    src: "/images/blog/calibration-photo-20261031-calibration-lab-desktop.jpg",
    mobileSrc: "/images/blog/calibration-photo-20261031-calibration-lab-mobile.jpg",
    width: 1200,
    height: 900,
    alt: "Technician calibrating a cylindrical plug gauge in a specialist metrology laboratory",
    caption: "Illustrative metrology and laboratory scene for an SR Insight Tender Radar summary (Photo: NASA/Lauren Hughes, public domain); not a photograph of a specific buyer, project or procurement site.",
  },
  electrical: {
    src: "/images/blog/machinery-fat-plc-enclosure-wiring-desktop.jpg",
    mobileSrc: "/images/blog/machinery-fat-plc-enclosure-wiring-mobile.jpg",
    width: 1200,
    height: 800,
    mobileWidth: 600,
    mobileHeight: 400,
    alt: "Open industrial electrical control cabinet showing PLC modules, power supplies and DIN-rail wiring",
    caption: "Illustrative electrical control cabinet for an SR Insight Tender Radar summary (Photo: sirdle, Wikimedia Commons, CC BY-SA 2.0); not a photograph of a specific buyer, project or procurement site.",
  },
  galvanized: {
    src: "/images/blog/hdg-structural-steel-finished-zinc-coating-desktop.jpg",
    mobileSrc: "/images/blog/hdg-structural-steel-finished-zinc-coating-mobile.jpg",
    width: 1200,
    height: 800,
    mobileWidth: 600,
    mobileHeight: 400,
    alt: "Finished hot-dip galvanized structural steel components staged for industrial construction",
    caption: "Illustrative galvanized structural steel for an SR Insight Tender Radar summary (Photo: ZINQ Galva Power, Wikimedia Commons, CC BY-SA 4.0); not a photograph of a specific buyer, project or procurement site.",
  },
  design: {
    src: "/images/blog/nnn-cad-engineering-drawing-desktop.webp",
    mobileSrc: "/images/blog/nnn-cad-engineering-drawing-mobile.webp",
    width: 960,
    height: 640,
    mobileWidth: 330,
    mobileHeight: 220,
    alt: "3D CAD workstation displaying mechanical engineering models and dimensions",
    caption: "Illustrative engineering design workstation for an SR Insight Tender Radar summary (Photo: Toolpathsubmanu, Wikimedia Commons, CC BY-SA 4.0); not a photograph of a specific buyer, project or procurement site.",
  },
  materials: {
    src: "/images/blog/coc-mill-sheet-steel-coils-desktop.jpg",
    mobileSrc: "/images/blog/coc-mill-sheet-steel-coils-mobile.jpg",
    width: 960,
    height: 720,
    mobileWidth: 330,
    mobileHeight: 248,
    alt: "Industrial steel coils stacked in a distribution warehouse with strapping and tracking tags",
    caption: "Illustrative industrial materials warehouse for an SR Insight Tender Radar summary (Photo: Antonio Carlos Rosset, Wikimedia Commons, CC BY-SA 4.0); not a photograph of a specific buyer, project or procurement site.",
  },
  power: {
    src: "/images/blog/origin-transformation-stator-winding-desktop.webp",
    mobileSrc: "/images/blog/origin-transformation-stator-winding-mobile.webp",
    width: 1200,
    height: 800,
    mobileWidth: 600,
    mobileHeight: 400,
    alt: "Technicians installing insulated stator coil windings inside a large industrial generator frame",
    caption: "Illustrative power-generation equipment scene for an SR Insight Tender Radar summary (Photo: Astronomyinertia, Wikimedia Commons, CC BY-SA 3.0); not a photograph of a specific buyer, project or procurement site.",
  },
  water: {
    src: "/images/blog/valve-forging-itp-ball-valve-pump-station-desktop.webp",
    mobileSrc: "/images/blog/valve-forging-itp-ball-valve-pump-station-mobile.webp",
    width: 960,
    height: 540,
    mobileWidth: 330,
    mobileHeight: 186,
    alt: "Large flanged ball valve with gear operator installed on a pump-station pipeline",
    caption: "Illustrative pump-station pipeline equipment for an SR Insight Tender Radar summary (Photo: Wilfra, Wikimedia Commons, public domain); not a photograph of a specific buyer, project or procurement site.",
  },
  logistics: {
    src: "/images/blog/bonded-logistics-warehouse-forklift-staging-desktop.jpg",
    mobileSrc: "/images/blog/bonded-logistics-warehouse-forklift-staging-mobile.jpg",
    width: 1200,
    height: 800,
    mobileWidth: 600,
    mobileHeight: 400,
    alt: "Heavy forklifts staging palletized cargo inside an intermodal warehouse facility",
    caption: "Illustrative warehouse freight staging scene for an SR Insight Tender Radar summary (Photo: Lance Cheung, USDA, public domain); not a photograph of a specific buyer, project or procurement site.",
  },
  port: {
    src: "/images/blog/ddp-importer-record-port-crane-desktop.jpg",
    mobileSrc: "/images/blog/ddp-importer-record-port-crane-mobile.jpg",
    width: 1200,
    height: 800,
    mobileWidth: 600,
    mobileHeight: 400,
    alt: "Container port crane and cargo-handling infrastructure for an industrial tender summary",
    caption: "Illustrative container-port crane for an SR Insight Tender Radar summary; not a photograph of a specific buyer, project or procurement site.",
  },
  factory: {
    src: "/images/blog/seller-invoice-factory-desktop.jpg",
    mobileSrc: "/images/blog/seller-invoice-factory-mobile.jpg",
    width: 960,
    height: 641,
    mobileWidth: 330,
    mobileHeight: 220,
    alt: "Factory production floor and inspection records for an industrial tender summary",
    caption: "Illustrative factory-floor scene for an SR Insight Tender Radar summary; not a photograph of a specific buyer, project or procurement site.",
  },
};

const TENDER_COVER_ROTATION = [
  TENDER_ILLUSTRATIVE_COVERS.machinery,
  TENDER_ILLUSTRATIVE_COVERS.steel,
  TENDER_ILLUSTRATIVE_COVERS.lab,
  TENDER_ILLUSTRATIVE_COVERS.electrical,
  TENDER_ILLUSTRATIVE_COVERS.galvanized,
  TENDER_ILLUSTRATIVE_COVERS.design,
  TENDER_ILLUSTRATIVE_COVERS.materials,
  TENDER_ILLUSTRATIVE_COVERS.power,
  TENDER_ILLUSTRATIVE_COVERS.water,
  TENDER_ILLUSTRATIVE_COVERS.logistics,
  TENDER_ILLUSTRATIVE_COVERS.port,
];

export function todayBangkok() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Bangkok",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function isRealIsoDate(value) {
  if (typeof value !== "string" || !ISO_DATE_RE.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function daysBetweenIso(earlier, later) {
  const a = Date.parse(`${earlier}T00:00:00Z`);
  const b = Date.parse(`${later}T00:00:00Z`);
  return Math.round((b - a) / 86_400_000);
}

function formatHumanDate(isoDate) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${isoDate}T00:00:00Z`));
}

function pickIllustrativeCover(category = "", title = "", seed = "") {
  const lower = `${category} ${title}`.toLowerCase();
  if (/(power|grid|distribution|substation|transformer|generator|stator)/.test(lower)) return { ...TENDER_ILLUSTRATIVE_COVERS.power };
  if (/(electrical|wiring|switchgear|plc|lighting)/.test(lower)) return { ...TENDER_ILLUSTRATIVE_COVERS.electrical };
  if (/(water|flood|dam|pump|valve|hydraulic|drainage|sewage)/.test(lower)) return { ...TENDER_ILLUSTRATIVE_COVERS.water };
  if (/(lab|diagnostic|medical|calibration|metrology|testing|inspection)/.test(lower)) return { ...TENDER_ILLUSTRATIVE_COVERS.lab };
  if (/(architect|design|cad|drawing|consult)/.test(lower)) return { ...TENDER_ILLUSTRATIVE_COVERS.design };
  if (/(bitumen|asphalt|road|material|coil|cement|aggregate)/.test(lower)) return { ...TENDER_ILLUSTRATIVE_COVERS.materials };
  if (/(galvaniz|school|learning|prefab|building|rehab)/.test(lower)) return { ...TENDER_ILLUSTRATIVE_COVERS.galvanized };
  if (/(steel|bridge|rebar|structural|fabricat|civil)/.test(lower)) return { ...TENDER_ILLUSTRATIVE_COVERS.steel };
  if (/(port|crane|marine|freight|container|rail|cargo)/.test(lower)) return { ...TENDER_ILLUSTRATIVE_COVERS.port };
  if (/(warehouse|logistics|supply|distribution|forklift)/.test(lower)) return { ...TENDER_ILLUSTRATIVE_COVERS.logistics };
  if (/(vehicle|truck|fire|rescue|equipment|machinery)/.test(lower)) return { ...TENDER_ILLUSTRATIVE_COVERS.machinery };
  if (seed) {
    const hash = createHash("sha256").update(String(seed)).digest()[0];
    return { ...TENDER_COVER_ROTATION[hash % TENDER_COVER_ROTATION.length] };
  }
  return { ...TENDER_ILLUSTRATIVE_COVERS.factory };
}

function inferTenderTopic(category = "", title = "") {
  const text = `${category} ${title}`.toLowerCase();
  if (/(inspect|audit|quality|test|cert|ndt|lab|aql|mtc)/.test(text)) return "Quality & Inspection";
  if (/(customs|tariff|compliance|policy|cbam|regulation|epd)/.test(text)) return "Policy & Customs";
  if (/(freight|shipping|container|pack|logistics|port|cargo|crane|rail)/.test(text)) return "Packaging & Logistics";
  if (/(contract|payment|bond|guarantee|letter of credit|insurance)/.test(text)) return "Contracts & Payment";
  if (/(quote|pricing|cost|rfq)/.test(text)) return "Pricing & Negotiation";
  if (/(steel|concrete|precast|pipe|valve|machinery|fabrication|equipment|cable|pump)/.test(text)) return "Production & Products";
  return "Supplier & Factory";
}

function checkLocalPublicAsset(src, publicDir = PUBLIC_DIR) {
  if (typeof src !== "string" || !src.startsWith("/") || src.startsWith("//")) return "must be a local /... path";
  if (src.includes("\\") || src.includes("?") || src.includes("#") || src.split("/").includes("..")) {
    return "must not contain traversal, backslashes, query or hash";
  }
  const abs = resolve(publicDir, `.${src}`);
  const rootPrefix = resolve(publicDir) + (process.platform === "win32" ? "\\" : "/");
  if (!abs.startsWith(rootPrefix)) return "path escapes public directory";
  if (!existsSync(abs) || !statSync(abs).isFile() || statSync(abs).size === 0) {
    return `local file missing or empty: ${src}`;
  }
  return null;
}

function safeWriteJsonAtomic(filePath, data) {
  mkdirSync(dirname(filePath), { recursive: true });
  const tmpPath = `${filePath}.${process.pid}.tmp`;
  writeFileSync(tmpPath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  renameSync(tmpPath, filePath);
}

function loadJsonArray(filePath, label) {
  if (!existsSync(filePath)) return [];
  const raw = JSON.parse(readFileSync(filePath, "utf8"));
  if (!Array.isArray(raw)) throw new Error(`${label} must be a JSON array: ${filePath}`);
  return raw;
}

function resolveInboxDir(explicitDir, envVar, candidates) {
  if (explicitDir) return { dir: resolve(explicitDir), source: "cli" };
  if (process.env[envVar]) return { dir: resolve(process.env[envVar]), source: `env:${envVar}` };
  for (const candidate of candidates) {
    if (existsSync(candidate)) return { dir: candidate, source: "auto-mount" };
  }
  return { dir: candidates[0], source: "auto-mount-absent" };
}

function parseJsonl(rawText) {
  const records = [];
  const errors = [];
  const lines = rawText.replace(/^\uFEFF/, "").split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    try {
      const parsed = JSON.parse(trimmed);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        errors.push({ line: i + 1, reason: "JSONL line must be a JSON object" });
        continue;
      }
      records.push({ line: i + 1, record: parsed });
    } catch (error) {
      errors.push({ line: i + 1, reason: `invalid JSON: ${error instanceof Error ? error.message : String(error)}` });
    }
  }
  return { records, errors };
}

function slugFromTenderId(tenderId) {
  const body = String(tenderId).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return `tender-${body}`;
}

function normalizeTenderRecord(raw, { publicDir = PUBLIC_DIR } = {}) {
  const metaInput = raw.tender && typeof raw.tender === "object" ? raw.tender : raw;
  const validated = validateTenderMeta({ ...metaInput, dedup_hash: "0".repeat(64) });
  if (validated.title.length < 16) throw new Error("title must be at least 16 characters");
  const dedupHash = createHash("sha256").update(tenderDedupPreimage(validated), "utf8").digest("hex");
  if (metaInput.dedup_hash && String(metaInput.dedup_hash).toLowerCase() !== dedupHash) {
    throw new Error("dedup_hash mismatch");
  }
  const tender = { ...validated, dedup_hash: dedupHash };

  const slug = raw.slug ? String(raw.slug).trim() : slugFromTenderId(tender.tender_id);
  if (!SLUG_RE.test(slug)) throw new Error(`invalid slug: ${slug}`);

  const topicRaw = raw.insights?.topic ?? raw.topic;
  const topic = topicRaw !== undefined ? String(topicRaw) : inferTenderTopic(tender.category, tender.title);
  if (!INSIGHT_TOPICS.includes(topic)) throw new Error(`invalid topic: ${topic}`);

  const formatRaw = raw.insights?.format ?? raw.format ?? "field-note";
  if (!ALLOWED_FORMATS.has(formatRaw)) throw new Error(`invalid format: ${formatRaw}`);

  const coverImage = raw.coverImage && typeof raw.coverImage === "object"
    ? raw.coverImage
    : pickIllustrativeCover(tender.category, tender.title, tender.tender_id);
  const coverErr = checkLocalPublicAsset(coverImage.src, publicDir);
  if (coverErr) throw new Error(`coverImage.src ${coverErr}`);
  if (coverImage.mobileSrc) {
    const mobileErr = checkLocalPublicAsset(coverImage.mobileSrc, publicDir);
    if (mobileErr) throw new Error(`coverImage.mobileSrc ${mobileErr}`);
  }
  if (!Number.isInteger(coverImage.width) || !Number.isInteger(coverImage.height) || coverImage.width <= 0 || coverImage.height <= 0) {
    throw new Error("coverImage width/height must be positive integers");
  }
  if (!coverImage.alt || coverImage.alt.length < 18 || !coverImage.caption || coverImage.caption.length < 18) {
    throw new Error("coverImage alt and caption must be at least 18 characters");
  }

  const isOpen = tender.status === "open";
  const tier = isOpen ? (ALLOWED_TIERS.has(raw.insights?.tier) && raw.insights.tier !== "C" ? raw.insights.tier : "B") : "C";
  const excerptCandidate = typeof raw.excerpt === "string" && raw.excerpt.trim().length >= 35
    ? raw.excerpt.trim()
    : `${tender.country} ${tender.category} tender notice from ${tender.buyer} (ID ${tender.tender_id}, deadline ${formatHumanDate(tender.deadline)}).`;
  const excerpt = excerptCandidate.length > 260 ? `${excerptCandidate.slice(0, 257)}...` : excerptCandidate;

  const articleBody = Array.isArray(raw.articleBody) && raw.articleBody.length > 0
    ? raw.articleBody
    : [
      {
        type: "paragraph",
        text: `Public procurement notice summary sourced from ${tender.source}. Review the original notice directly for binding requirements, eligibility criteria and submission procedures.`,
      },
      { type: "heading", text: "Tender snapshot" },
      {
        type: "list",
        ordered: false,
        items: [
          `Tender ID: ${tender.tender_id}`,
          `Buyer: ${tender.buyer}`,
          `Country: ${tender.country}`,
          `Category: ${tender.category}`,
          `Published: ${formatHumanDate(tender.publish_date)}`,
          `Deadline: ${formatHumanDate(tender.deadline)}`,
          `Status: ${tender.status}`,
        ],
      },
      {
        type: "paragraph",
        text: isOpen
          ? "Status is open as of the latest daily build. Confirm deadline extensions and addenda on the official source portal before preparing a bid."
          : "This notice is closed or archived and retained for reference only with noindex metadata.",
      },
    ];

  return {
    slug,
    title: tender.title,
    excerpt,
    date: tender.publish_date,
    dateModified: isRealIsoDate(raw.dateModified) ? raw.dateModified : tender.publish_date,
    category: "Tenders",
    layout: "editorial",
    readTime: "1 min read",
    sections: [],
    insights: {
      topic,
      tier,
      format: formatRaw,
      kind: "tender",
      ...(isOpen ? {} : { archived: true }),
    },
    tender,
    coverImage,
    articleBody,
  };
}

function validateEditorialPost(raw, { publicDir = PUBLIC_DIR } = {}) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error("editorial entry must be an object");
  const slug = String(raw.slug ?? "").trim();
  if (!SLUG_RE.test(slug)) throw new Error(`invalid slug: ${slug || "(empty)"}`);
  if (typeof raw.title !== "string" || raw.title.trim().length < 16) throw new Error("title must be >= 16 chars");
  if (typeof raw.excerpt !== "string" || raw.excerpt.trim().length < 35) throw new Error("excerpt must be >= 35 chars");
  if (!isRealIsoDate(raw.date)) throw new Error(`invalid ISO date: ${String(raw.date)}`);
  if (raw.dateModified !== undefined && !isRealIsoDate(raw.dateModified)) {
    throw new Error(`invalid dateModified: ${String(raw.dateModified)}`);
  }
  if (!Array.isArray(raw.articleBody) || raw.articleBody.length === 0) {
    throw new Error("articleBody must be a non-empty array");
  }
  if (!raw.coverImage || typeof raw.coverImage !== "object") {
    throw new Error("coverImage is required for editorial posts (no synthetic fallback allowed)");
  }
  const coverErr = checkLocalPublicAsset(raw.coverImage.src, publicDir);
  if (coverErr) throw new Error(`coverImage.src ${coverErr}`);
  if (raw.coverImage.mobileSrc) {
    const mobileErr = checkLocalPublicAsset(raw.coverImage.mobileSrc, publicDir);
    if (mobileErr) throw new Error(`coverImage.mobileSrc ${mobileErr}`);
  }
  if (!Number.isInteger(raw.coverImage.width) || !Number.isInteger(raw.coverImage.height) || raw.coverImage.width <= 0 || raw.coverImage.height <= 0) {
    throw new Error("coverImage width/height must be positive integers");
  }
  if (!raw.coverImage.alt || raw.coverImage.alt.length < 18 || !raw.coverImage.caption || raw.coverImage.caption.length < 18) {
    throw new Error("coverImage alt and caption must be at least 18 characters");
  }
  for (const [index, block] of raw.articleBody.entries()) {
    if (block?.type === "illustration") {
      const figErr = checkLocalPublicAsset(block.src, publicDir);
      if (figErr) throw new Error(`articleBody[${index}].src ${figErr}`);
    }
  }
  if (raw.insights?.topic !== undefined && !INSIGHT_TOPICS.includes(raw.insights.topic)) {
    throw new Error(`invalid insights.topic: ${raw.insights.topic}`);
  }
  if (raw.insights?.tier !== undefined && !ALLOWED_TIERS.has(raw.insights.tier)) {
    throw new Error(`invalid insights.tier: ${raw.insights.tier}`);
  }
  return {
    ...raw,
    slug,
    sections: Array.isArray(raw.sections) ? raw.sections : [],
  };
}

function readEditorialInboxFiles(dayDir) {
  const preferred = ["editorial.json", "posts.json"];
  for (const name of preferred) {
    const candidate = join(dayDir, name);
    if (existsSync(candidate)) return [candidate];
  }
  return readdirSync(dayDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
    .map((entry) => join(dayDir, entry.name))
    .sort();
}

export function runDailySync(options = {}) {
  const date = options.date ?? todayBangkok();
  if (!isRealIsoDate(date)) throw new Error(`invalid --date value: ${date}`);
  const dryRun = Boolean(options.dryRun);
  const archiveAfterDays = options.archiveAfterDays === undefined ? 30 : options.archiveAfterDays;
  if (archiveAfterDays !== null && (!Number.isInteger(archiveAfterDays) || archiveAfterDays < 0)) {
    throw new Error("--archive-after-days must be a non-negative integer");
  }
  const publicDir = options.publicDir ?? PUBLIC_DIR;
  const dailyTendersPath = resolve(options.dailyTendersFile ?? DEFAULT_DAILY_TENDERS);
  const dailyEditorialPath = resolve(options.dailyEditorialFile ?? DEFAULT_DAILY_EDITORIAL);
  const blueprintPath = resolve(options.blueprintFile ?? DEFAULT_BLUEPRINT);
  const runMigrate = options.runMigrate !== false && !dryRun;

  const tenderInbox = resolveInboxDir(options.tenderInbox, "SR_TENDER_INBOX_DIR", DEFAULT_TENDER_INBOX_CANDIDATES);
  const editorialInbox = resolveInboxDir(options.editorialInbox, "SR_EDITORIAL_INBOX_DIR", DEFAULT_EDITORIAL_INBOX_CANDIDATES);

  const existingPosts = options.existingPosts ?? loadRawPosts();
  const blueprint = existsSync(blueprintPath) ? JSON.parse(readFileSync(blueprintPath, "utf8")) : null;
  const baselineSlugs = new Set(blueprint?.baseline?.slugs ?? []);
  const baselineCountBefore = existingPosts.filter((post) => baselineSlugs.has(post.slug)).length;
  if (baselineSlugs.size === 63 && baselineCountBefore !== 63) {
    throw new Error(`baseline integrity error before sync: found ${baselineCountBefore}/63 baseline articles`);
  }

  const dailyTenders = loadJsonArray(dailyTendersPath, "daily-tenders.json");
  const dailyEditorial = loadJsonArray(dailyEditorialPath, "daily-editorial.json");

  const nextDailyTenders = structuredClone(dailyTenders);
  const nextDailyEditorial = structuredClone(dailyEditorial);

  const knownSlugs = new Set(existingPosts.map((post) => post.slug));
  for (const post of dailyTenders) knownSlugs.add(post.slug);
  for (const post of dailyEditorial) knownSlugs.add(post.slug);

  const knownTenderById = new Map();
  const knownTenderHashes = new Set();
  for (const post of [...existingPosts, ...dailyTenders]) {
    if (post.tender?.tender_id) {
      knownTenderById.set(post.tender.tender_id, String(post.tender.dedup_hash || "").toLowerCase());
    }
    if (post.tender?.dedup_hash) {
      knownTenderHashes.add(String(post.tender.dedup_hash).toLowerCase());
    }
  }

  const tenderReceipt = {
    inboxDir: tenderInbox.dir,
    inboxSource: tenderInbox.source,
    dailyFile: join(tenderInbox.dir, date, "tenders.jsonl"),
    status: "ok",
    totalRead: 0,
    added: [],
    duplicatesSkipped: [],
    expiredToClosed: [],
    closedToArchived: [],
    expiredStaticAlerts: [],
    rejected: [],
  };

  if (!existsSync(tenderInbox.dir)) {
    tenderReceipt.status = "skipped_missing_inbox";
  } else if (!existsSync(tenderReceipt.dailyFile)) {
    tenderReceipt.status = "skipped_no_daily_file";
  } else {
    const rawText = readFileSync(tenderReceipt.dailyFile, "utf8");
    const { records, errors } = parseJsonl(rawText);
    tenderReceipt.totalRead = records.length + errors.length;
    for (const err of errors) {
      tenderReceipt.rejected.push({ line: err.line, reason: err.reason });
    }
    for (const { line, record } of records) {
      let post;
      try {
        post = normalizeTenderRecord(record, { publicDir });
      } catch (error) {
        tenderReceipt.rejected.push({
          line,
          tender_id: record.tender_id ?? record.tender?.tender_id ?? null,
          reason: error instanceof Error ? error.message : String(error),
        });
        continue;
      }
      const existingHash = knownTenderById.get(post.tender.tender_id);
      if (existingHash !== undefined) {
        if (existingHash === post.tender.dedup_hash) {
          tenderReceipt.duplicatesSkipped.push({ line, tender_id: post.tender.tender_id, reason: "same_tender_id_and_hash" });
        } else {
          tenderReceipt.rejected.push({
            line,
            tender_id: post.tender.tender_id,
            reason: "conflicting_dedup_hash_for_existing_tender_id",
          });
        }
        continue;
      }
      if (knownTenderHashes.has(post.tender.dedup_hash)) {
        tenderReceipt.duplicatesSkipped.push({ line, tender_id: post.tender.tender_id, reason: "duplicate_dedup_hash" });
        continue;
      }
      if (knownSlugs.has(post.slug)) {
        tenderReceipt.rejected.push({ line, tender_id: post.tender.tender_id, slug: post.slug, reason: "slug_collision" });
        continue;
      }
      knownSlugs.add(post.slug);
      knownTenderById.set(post.tender.tender_id, post.tender.dedup_hash);
      knownTenderHashes.add(post.tender.dedup_hash);
      nextDailyTenders.push(post);
      tenderReceipt.added.push({ slug: post.slug, tender_id: post.tender.tender_id, status: post.tender.status, deadline: post.tender.deadline });
    }
  }

  // Expiration demotion for all managed daily tenders (open -> closed -> archived).
  for (const post of nextDailyTenders) {
    if (!post.tender) continue;
    const overdueDays = daysBetweenIso(post.tender.deadline, date);
    if (post.tender.status === "open" && overdueDays > 0) {
      const targetStatus = archiveAfterDays !== null && overdueDays > archiveAfterDays ? "archived" : "closed";
      post.tender = { ...post.tender, status: targetStatus };
      post.insights = { ...(post.insights ?? {}), kind: "tender", tier: "C", archived: true };
      post.dateModified = date;
      if (targetStatus === "archived") {
        tenderReceipt.closedToArchived.push({ slug: post.slug, tender_id: post.tender.tender_id, deadline: post.tender.deadline, from: "open" });
      } else {
        tenderReceipt.expiredToClosed.push({ slug: post.slug, tender_id: post.tender.tender_id, deadline: post.tender.deadline });
      }
    } else if (post.tender.status === "closed" && archiveAfterDays !== null && overdueDays > archiveAfterDays) {
      post.tender = { ...post.tender, status: "archived" };
      post.insights = { ...(post.insights ?? {}), kind: "tender", tier: "C", archived: true };
      post.dateModified = date;
      tenderReceipt.closedToArchived.push({ slug: post.slug, tender_id: post.tender.tender_id, deadline: post.tender.deadline, from: "closed" });
    }
  }

  // Alert on any static TS tenders (e.g., sample-tenders.ts) whose deadline has passed.
  const dailyTenderSlugs = new Set(nextDailyTenders.map((post) => post.slug));
  for (const post of existingPosts) {
    if (dailyTenderSlugs.has(post.slug)) continue;
    if (post.tender?.status === "open" && daysBetweenIso(post.tender.deadline, date) > 0) {
      tenderReceipt.expiredStaticAlerts.push({
        slug: post.slug,
        tender_id: post.tender.tender_id,
        deadline: post.tender.deadline,
        note: "Defined in static TS module; update manually before production rebuild to keep sitemap/robots aligned.",
      });
    }
  }

  const editorialReceipt = {
    inboxDir: editorialInbox.dir,
    inboxSource: editorialInbox.source,
    dayDir: join(editorialInbox.dir, date),
    status: "ok",
    filesRead: [],
    added: [],
    duplicatesSkipped: [],
    rejected: [],
  };

  if (!existsSync(editorialInbox.dir)) {
    editorialReceipt.status = "skipped_missing_inbox";
  } else if (!existsSync(editorialReceipt.dayDir)) {
    editorialReceipt.status = "skipped_no_daily_file";
  } else {
    const files = readEditorialInboxFiles(editorialReceipt.dayDir);
    if (files.length === 0) {
      editorialReceipt.status = "skipped_no_daily_file";
    } else {
      for (const file of files) {
        editorialReceipt.filesRead.push(file);
        let parsed;
        try {
          parsed = JSON.parse(readFileSync(file, "utf8").replace(/^\uFEFF/, ""));
        } catch (error) {
          editorialReceipt.rejected.push({ file, reason: `invalid JSON: ${error instanceof Error ? error.message : String(error)}` });
          continue;
        }
        const entries = Array.isArray(parsed) ? parsed : [parsed];
        for (const entry of entries) {
          let validated;
          try {
            validated = validateEditorialPost(entry, { publicDir });
          } catch (error) {
            editorialReceipt.rejected.push({
              file,
              slug: entry?.slug ?? null,
              reason: error instanceof Error ? error.message : String(error),
            });
            continue;
          }
          if (baselineSlugs.has(validated.slug)) {
            editorialReceipt.rejected.push({ file, slug: validated.slug, reason: "cannot_overwrite_baseline_article" });
            continue;
          }
          if (knownSlugs.has(validated.slug)) {
            editorialReceipt.duplicatesSkipped.push({ file, slug: validated.slug, reason: "duplicate_slug" });
            continue;
          }
          knownSlugs.add(validated.slug);
          nextDailyEditorial.push(validated);
          editorialReceipt.added.push({ slug: validated.slug, date: validated.date });
        }
      }
    }
  }

  // Sort deterministically by date desc, then slug asc so reruns are byte-stable.
  nextDailyTenders.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
  nextDailyEditorial.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));

  const tendersChanged = JSON.stringify(nextDailyTenders) !== JSON.stringify(dailyTenders);
  const editorialChanged = JSON.stringify(nextDailyEditorial) !== JSON.stringify(dailyEditorial);
  const changedFiles = [];
  let migrateRan = false;

  if (!dryRun) {
    if (tendersChanged) {
      safeWriteJsonAtomic(dailyTendersPath, nextDailyTenders);
      changedFiles.push(dailyTendersPath);
    }
    if (editorialChanged) {
      safeWriteJsonAtomic(dailyEditorialPath, nextDailyEditorial);
      changedFiles.push(dailyEditorialPath);
    }
    if (runMigrate && (tendersChanged || editorialChanged)) {
      const migrateScript = join(repoRoot, "scripts", "migrate-insights-phase1.mjs");
      const result = spawnSync(process.execPath, [migrateScript], { cwd: repoRoot, encoding: "utf8" });
      if (result.status !== 0) {
        throw new Error(`migrate-insights-phase1 failed: ${result.stderr || result.stdout}`);
      }
      migrateRan = true;
      changedFiles.push(blueprintPath);
    }
  }

  const receipt = {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    date,
    dryRun,
    archiveAfterDays,
    baseline: {
      expected: baselineSlugs.size || 63,
      intactBefore: baselineCountBefore,
      intact: baselineSlugs.size === 0 ? true : baselineCountBefore === 63,
    },
    tenders: tenderReceipt,
    editorial: editorialReceipt,
    summary: {
      tendersChanged,
      editorialChanged,
      migrateRan,
      changedFiles,
      totalDailyTenders: nextDailyTenders.length,
      totalDailyEditorial: nextDailyEditorial.length,
    },
    nextStep: dryRun
      ? "Review receipt; rerun without --dry-run to apply changes."
      : changedFiles.length > 0
        ? "Run npm run check:insights, npm run check:publication, npm run test:publication, and npm run prod:site:build."
        : "No content changes needed; existing site build remains current.",
  };

  if (!options.noReceipt) {
    const receiptPath = resolve(options.receipt ?? join(DEFAULT_RECEIPTS_DIR, `daily-sync-${date}.json`));
    safeWriteJsonAtomic(receiptPath, receipt);
    receipt.receiptPath = receiptPath;
  }

  return receipt;
}

function parseArgs(argv) {
  const options = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--dry-run") options.dryRun = true;
    else if (arg === "--no-receipt") options.noReceipt = true;
    else if (arg === "--no-migrate") options.runMigrate = false;
    else if (arg === "--date") options.date = argv[++i];
    else if (arg === "--tender-inbox") options.tenderInbox = argv[++i];
    else if (arg === "--editorial-inbox") options.editorialInbox = argv[++i];
    else if (arg === "--receipt") options.receipt = argv[++i];
    else if (arg === "--archive-after-days") {
      const value = argv[++i];
      options.archiveAfterDays = value === "none" ? null : Number.parseInt(value, 10);
    } else if (arg === "--daily-tenders-file") options.dailyTendersFile = argv[++i];
    else if (arg === "--daily-editorial-file") options.dailyEditorialFile = argv[++i];
    else if (arg === "--blueprint-file") options.blueprintFile = argv[++i];
    else if (arg === "--help" || arg === "-h") {
      console.log("Usage: node scripts/site/sync-daily-content.mjs [--date YYYY-MM-DD] [--tender-inbox DIR] [--editorial-inbox DIR] [--dry-run] [--archive-after-days N|none] [--receipt PATH] [--no-receipt] [--no-migrate]");
      process.exit(0);
    } else {
      throw new Error(`unknown argument: ${arg}`);
    }
  }
  return options;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const receipt = runDailySync(parseArgs(process.argv.slice(2)));
    console.log(JSON.stringify({
      date: receipt.date,
      dryRun: receipt.dryRun,
      tendersStatus: receipt.tenders.status,
      tendersAdded: receipt.tenders.added.length,
      tendersDupes: receipt.tenders.duplicatesSkipped.length,
      tendersClosed: receipt.tenders.expiredToClosed.length,
      tendersArchived: receipt.tenders.closedToArchived.length,
      tendersRejected: receipt.tenders.rejected.length,
      editorialStatus: receipt.editorial.status,
      editorialAdded: receipt.editorial.added.length,
      editorialDupes: receipt.editorial.duplicatesSkipped.length,
      editorialRejected: receipt.editorial.rejected.length,
      baselineIntact: receipt.baseline.intact,
      changedFiles: receipt.summary.changedFiles.length,
      receiptPath: receipt.receiptPath ?? null,
    }, null, 2));
    if (receipt.tenders.rejected.length > 0 || receipt.editorial.rejected.length > 0) {
      console.warn("sync-daily-content: some records were rejected; inspect the receipt for details.");
    }
  } catch (error) {
    console.error(`sync-daily-content: ${error instanceof Error ? error.message : String(error)}`);
    process.exit(1);
  }
}
