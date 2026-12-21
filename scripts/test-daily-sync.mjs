import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { tenderDedupPreimage } from "../src/lib/tenders.ts";
import { runDailySync } from "./site/sync-daily-content.mjs";
import { buildBlueprint, loadRawPosts } from "./migrate-insights-phase1.mjs";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const blueprintPath = join(repoRoot, "src", "content", "blog", "insights-phase1.json");
const sampleCover = {
  src: "/images/blog/ddp-importer-record-port-crane-desktop.jpg",
  mobileSrc: "/images/blog/ddp-importer-record-port-crane-mobile.jpg",
  width: 1200,
  height: 800,
  mobileWidth: 600,
  mobileHeight: 400,
  alt: "Container port crane photograph for daily sync regression testing",
  caption: "Illustrative container-port crane used only in automated daily-sync unit tests.",
};

function makeTempDir() {
  const dir = mkdtempSync(join(tmpdir(), "sr-daily-sync-"));
  return dir;
}

function makeTender(overrides = {}) {
  const base = {
    tender_id: "EU-TED-2026-1001",
    source: "TED Europa",
    title: "Industrial crane procurement and load testing framework",
    buyer: "Example Baltic Port Authority",
    country: "Poland",
    category: "Port equipment",
    publish_date: "2026-12-20",
    deadline: "2027-01-15",
    status: "open",
    source_url: "https://ted.europa.eu/en/notice/-/detail/1001-2026",
    ...overrides,
  };
  const dedup_hash = createHash("sha256").update(tenderDedupPreimage(base), "utf8").digest("hex");
  return { ...base, dedup_hash };
}

test("missing inbox and missing daily file safely skip without mutating stores", () => {
  const tmp = makeTempDir();
  try {
    const dailyTendersFile = join(tmp, "daily-tenders.json");
    const dailyEditorialFile = join(tmp, "daily-editorial.json");
    const receiptPath = join(tmp, "receipt.json");
    writeFileSync(dailyTendersFile, "[]\n", "utf8");
    writeFileSync(dailyEditorialFile, "[]\n", "utf8");

    const missingReceipt = runDailySync({
      date: "2026-12-21",
      tenderInbox: join(tmp, "no-such-tender-inbox"),
      editorialInbox: join(tmp, "no-such-editorial-inbox"),
      dailyTendersFile,
      dailyEditorialFile,
      blueprintFile: blueprintPath,
      receipt: receiptPath,
      runMigrate: false,
    });
    assert.equal(missingReceipt.tenders.status, "skipped_missing_inbox");
    assert.equal(missingReceipt.editorial.status, "skipped_missing_inbox");
    assert.equal(missingReceipt.baseline.intact, true);
    assert.equal(missingReceipt.summary.changedFiles.length, 0);
    assert.ok(existsSync(receiptPath));
    assert.equal(readFileSync(dailyTendersFile, "utf8"), "[]\n");

    mkdirSync(join(tmp, "tender-inbox"), { recursive: true });
    mkdirSync(join(tmp, "editorial-inbox"), { recursive: true });
    const noFileReceipt = runDailySync({
      date: "2026-12-21",
      tenderInbox: join(tmp, "tender-inbox"),
      editorialInbox: join(tmp, "editorial-inbox"),
      dailyTendersFile,
      dailyEditorialFile,
      blueprintFile: blueprintPath,
      receipt: receiptPath,
      runMigrate: false,
    });
    assert.equal(noFileReceipt.tenders.status, "skipped_no_daily_file");
    assert.equal(noFileReceipt.editorial.status, "skipped_no_daily_file");
    assert.equal(noFileReceipt.summary.changedFiles.length, 0);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test("JSONL tender ingestion is idempotent, deduplicates, rejects hash conflicts, and honors --dry-run", () => {
  const tmp = makeTempDir();
  try {
    const day = "2026-12-21";
    const tenderInbox = join(tmp, "SR_Tender_Inbox");
    const dayDir = join(tenderInbox, day);
    mkdirSync(dayDir, { recursive: true });
    const dailyTendersFile = join(tmp, "daily-tenders.json");
    const dailyEditorialFile = join(tmp, "daily-editorial.json");
    writeFileSync(dailyTendersFile, "[]\n", "utf8");
    writeFileSync(dailyEditorialFile, "[]\n", "utf8");

    const good = makeTender();
    const badHash = { ...makeTender({ tender_id: "EU-TED-2026-1002", source_url: "https://ted.europa.eu/en/notice/-/detail/1002-2026" }), dedup_hash: "f".repeat(64) };
    const existingSampleDup = makeTender({
      tender_id: "SR-TND-2026-001",
      buyer: "Sample North Sea Port Authority",
      deadline: "2027-02-28",
      source_url: "https://www.sourcerating.com/blog/sample-tender-port-terminal-crane-prequalification",
    });
    const conflictSample = {
      ...existingSampleDup,
      buyer: "Altered Buyer Name",
      dedup_hash: createHash("sha256").update(tenderDedupPreimage({ ...existingSampleDup, buyer: "Altered Buyer Name" }), "utf8").digest("hex"),
    };
    const jsonl = [
      "# comment line",
      JSON.stringify(good),
      JSON.stringify(good), // duplicate in same batch
      JSON.stringify(existingSampleDup), // duplicate against sample-tenders.ts
      JSON.stringify(conflictSample), // conflicting hash for existing tender_id
      JSON.stringify(badHash), // bad supplied dedup_hash
      "{not-json",
    ].join("\n");
    writeFileSync(join(dayDir, "tenders.jsonl"), jsonl, "utf8");

    // 1. Dry-run must leave daily-tenders.json untouched.
    const dryReceipt = runDailySync({
      date: day,
      dryRun: true,
      tenderInbox,
      editorialInbox: join(tmp, "empty-editorial"),
      dailyTendersFile,
      dailyEditorialFile,
      blueprintFile: blueprintPath,
      receipt: join(tmp, "dry-receipt.json"),
      runMigrate: false,
    });
    assert.equal(dryReceipt.dryRun, true);
    assert.equal(dryReceipt.tenders.added.length, 1);
    assert.equal(dryReceipt.tenders.duplicatesSkipped.length, 2);
    assert.equal(dryReceipt.tenders.rejected.length, 3);
    assert.equal(readFileSync(dailyTendersFile, "utf8"), "[]\n");

    // 2. Real run persists only the valid unique tender.
    const applyReceipt = runDailySync({
      date: day,
      tenderInbox,
      editorialInbox: join(tmp, "empty-editorial"),
      dailyTendersFile,
      dailyEditorialFile,
      blueprintFile: blueprintPath,
      receipt: join(tmp, "apply-receipt.json"),
      runMigrate: false,
    });
    assert.equal(applyReceipt.tenders.added.length, 1);
    assert.equal(applyReceipt.summary.tendersChanged, true);
    const stored = JSON.parse(readFileSync(dailyTendersFile, "utf8"));
    assert.equal(stored.length, 1);
    assert.equal(stored[0].tender.tender_id, good.tender_id);
    assert.equal(stored[0].insights.kind, "tender");
    assert.equal(stored[0].insights.tier, "B");

    // 3. Rerun on the exact same day is completely idempotent.
    const rerunReceipt = runDailySync({
      date: day,
      tenderInbox,
      editorialInbox: join(tmp, "empty-editorial"),
      dailyTendersFile,
      dailyEditorialFile,
      blueprintFile: blueprintPath,
      receipt: join(tmp, "rerun-receipt.json"),
      runMigrate: false,
    });
    assert.equal(rerunReceipt.tenders.added.length, 0);
    assert.equal(rerunReceipt.tenders.duplicatesSkipped.length, 3);
    assert.equal(rerunReceipt.summary.tendersChanged, false);
    assert.equal(rerunReceipt.summary.changedFiles.length, 0);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test("expired daily tenders demote open -> closed -> archived and blueprint marks them noindex/unlisted", () => {
  const tmp = makeTempDir();
  try {
    const dailyTendersFile = join(tmp, "daily-tenders.json");
    const dailyEditorialFile = join(tmp, "daily-editorial.json");
    const tenderInbox = join(tmp, "SR_Tender_Inbox");
    mkdirSync(join(tenderInbox, "2026-12-01"), { recursive: true });
    writeFileSync(dailyTendersFile, "[]\n", "utf8");
    writeFileSync(dailyEditorialFile, "[]\n", "utf8");

    const closingSoon = makeTender({
      tender_id: "EU-TED-2026-2001",
      publish_date: "2026-12-01",
      deadline: "2026-12-10",
      source_url: "https://ted.europa.eu/en/notice/-/detail/2001-2026",
    });
    writeFileSync(join(tenderInbox, "2026-12-01", "tenders.jsonl"), `${JSON.stringify(closingSoon)}\n`, "utf8");

    runDailySync({
      date: "2026-12-01",
      tenderInbox,
      editorialInbox: join(tmp, "none"),
      dailyTendersFile,
      dailyEditorialFile,
      blueprintFile: blueprintPath,
      noReceipt: true,
      runMigrate: false,
    });

    // Day after deadline -> demoted to closed, tier C, archived true.
    const closedReceipt = runDailySync({
      date: "2026-12-11",
      tenderInbox,
      editorialInbox: join(tmp, "none"),
      dailyTendersFile,
      dailyEditorialFile,
      blueprintFile: blueprintPath,
      noReceipt: true,
      runMigrate: false,
      archiveAfterDays: 30,
    });
    assert.equal(closedReceipt.tenders.expiredToClosed.length, 1);
    const afterClose = JSON.parse(readFileSync(dailyTendersFile, "utf8"));
    assert.equal(afterClose[0].tender.status, "closed");
    assert.equal(afterClose[0].insights.tier, "C");
    assert.equal(afterClose[0].insights.archived, true);

    // Feed through buildBlueprint to verify noindex + removed from feed/sitemap + no CTA.
    const rawPosts = loadRawPosts();
    const bp = buildBlueprint([...rawPosts, ...afterClose]);
    const entry = bp.articles.find((a) => a.slug === afterClose[0].slug);
    assert.equal(entry.tier, "C");
    assert.equal(entry.archived, true);
    assert.equal(entry.indexable, false);
    assert.equal(entry.inFeed, false);
    assert.equal(entry.inSitemap, false);
    assert.equal(entry.cta, null);

    // Past 30 days overdue -> demoted to archived.
    const archivedReceipt = runDailySync({
      date: "2027-01-15",
      tenderInbox,
      editorialInbox: join(tmp, "none"),
      dailyTendersFile,
      dailyEditorialFile,
      blueprintFile: blueprintPath,
      noReceipt: true,
      runMigrate: false,
      archiveAfterDays: 30,
    });
    assert.equal(archivedReceipt.tenders.closedToArchived.length, 1);
    const afterArchive = JSON.parse(readFileSync(dailyTendersFile, "utf8"));
    assert.equal(afterArchive[0].tender.status, "archived");
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test("editorial ingestion accepts valid local-photo post and rejects remote or missing covers", () => {
  const tmp = makeTempDir();
  try {
    const day = "2026-12-21";
    const editorialInbox = join(tmp, "sourcerating-editorial");
    mkdirSync(join(editorialInbox, day), { recursive: true });
    const dailyTendersFile = join(tmp, "daily-tenders.json");
    const dailyEditorialFile = join(tmp, "daily-editorial.json");
    writeFileSync(dailyTendersFile, "[]\n", "utf8");
    writeFileSync(dailyEditorialFile, "[]\n", "utf8");

    const validPost = {
      slug: "daily-sync-test-editorial-note",
      title: "Daily sync verification note for industrial buyer checklists",
      excerpt: "A deterministic test article confirming local verified cover validation during daily sync.",
      date: day,
      category: "Quality & Inspection",
      layout: "editorial",
      readTime: "1 min read",
      sections: [],
      coverImage: sampleCover,
      articleBody: [{ type: "paragraph", text: "Pre-shipment inspection records should match the actual packing lot and heat number." }],
    };
    const remoteCoverPost = {
      ...validPost,
      slug: "daily-sync-remote-cover-rejected",
      coverImage: { ...sampleCover, src: "https://example.com/fake-image.jpg" },
    };
    const missingCoverPost = {
      ...validPost,
      slug: "daily-sync-missing-cover-rejected",
      coverImage: { ...sampleCover, src: "/images/blog/does-not-exist-99999.jpg" },
    };
    writeFileSync(
      join(editorialInbox, day, "editorial.json"),
      JSON.stringify([validPost, remoteCoverPost, missingCoverPost]),
      "utf8",
    );

    const receipt = runDailySync({
      date: day,
      tenderInbox: join(tmp, "no-tenders"),
      editorialInbox,
      dailyTendersFile,
      dailyEditorialFile,
      blueprintFile: blueprintPath,
      noReceipt: true,
      runMigrate: false,
    });
    assert.equal(receipt.editorial.added.length, 1);
    assert.equal(receipt.editorial.rejected.length, 2);
    assert.equal(JSON.parse(readFileSync(dailyEditorialFile, "utf8"))[0].slug, validPost.slug);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test("build-prod --dry-run validates baseline and reports expired open tenders without building", () => {
  const tmp = makeTempDir();
  try {
    const receiptPath = join(tmp, "build-dry-run.json");
    const ok = spawnSync(
      process.execPath,
      ["scripts/site/build-prod.mjs", "--dry-run", "--as-of", "2026-12-21", "--receipt", receiptPath],
      { cwd: repoRoot, encoding: "utf8" },
    );
    assert.equal(ok.status, 0, ok.stderr || ok.stdout);
    const summary = JSON.parse(readFileSync(receiptPath, "utf8"));
    assert.equal(summary.mode, "dry-run");
    assert.equal(summary.baselineTotal, 63);
    assert.equal(summary.expiredOpenTenders.length, 0);

    const expiredCheck = spawnSync(
      process.execPath,
      ["scripts/site/build-prod.mjs", "--dry-run", "--strict-expiry", "--as-of", "2027-03-01"],
      { cwd: repoRoot, encoding: "utf8" },
    );
    assert.equal(expiredCheck.status, 1, "strict-expiry must fail when an open tender deadline has passed");
    assert.match(expiredCheck.stderr, /SR-TND-2026-001/);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});
