// Real-SQLite integration tests for the durable outbox.
//
// The Worker no longer carries its own SQL: it calls createD1OutboxStore, and
// these tests run that exact module against node:sqlite with the checked-in
// staging migrations applied. That makes the claim CAS, the fenced writes and
// the atomic job+row batch real database behaviour, not a JavaScript model.
//
// Scope note: this is a local SQLite engine using the same SQL D1 supports. It
// proves the transaction/claim invariants; it does not prove Cloudflare-side
// behaviour, which is verified separately on the staging Worker.
import { test } from "node:test";
import assert from "node:assert/strict";
import { SqliteD1 } from "./sqlite-d1.mjs";
import { createD1OutboxStore } from "../../src/lib/studio/outbox-d1.ts";
import { backoffIso, deliverOutboxRow, processOutbox } from "../../src/lib/studio/outbox.ts";
import { MAX_OUTBOX_ATTEMPTS } from "../../src/lib/studio/core.ts";

const T0 = "2026-12-16T00:00:00.000Z";
const t = (minutes) => new Date(Date.parse(T0) + minutes * 60_000).toISOString();

function makeJob(id = "job-11111111-1111-4111-8111-111111111111", overrides = {}) {
  const outbox = overrides.outbox === null ? null : {
    id: `${id}-r1`,
    to: "buyer@example.test",
    subject: "Your preview",
    body: "body",
    link: "https://staging.example/preview?token=x",
    status: "queued",
    attempts: 0,
    createdAt: T0,
    updatedAt: T0,
    ...(overrides.outbox ?? {}),
  };
  return {
    id,
    messageId: `msg-${id}`,
    source: "form",
    submitterEmail: "buyer@example.test",
    templateSlug: "trading",
    facts: { language: "en", products: ["Steel coils"], services: [], sensitiveClaims: [], injectionDetected: false, missingFields: [] },
    acceptedAttachments: [],
    quarantinedAttachments: [],
    renderModel: { templateSlug: "trading", companyName: "Acme Trading", language: "en", sections: [], approvalRequired: false, sourceFacts: {} },
    status: "delivered",
    revision: 1,
    createdAt: T0,
    previewExpiresAt: t(60 * 24 * 14),
    deleteAfter: t(60 * 24 * 30),
    consent: true,
    audit: [],
    outbox,
    ...Object.fromEntries(Object.entries(overrides).filter(([k]) => k !== "outbox")),
  };
}

function seed(db, job, { version = 0, row } = {}) {
  db.exec(
    "INSERT INTO jobs (id, message_id, status, revision, version, data_json, created_at, delete_after) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    job.id, job.messageId, job.status, job.revision, version, JSON.stringify(job), job.createdAt, job.deleteAfter,
  );
  if (job.outbox) {
    db.exec(
      "INSERT INTO outbox (id, job_id, revision, to_addr, status, attempts, created_at, updated_at, next_attempt_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
      job.outbox.id, job.id, job.revision, job.outbox.to, job.outbox.status, job.outbox.attempts,
      job.outbox.createdAt, job.outbox.updatedAt, job.outbox.nextAttemptAt ?? null,
    );
  }
  if (row) db.exec("UPDATE outbox SET status = ?, attempts = ?, updated_at = ? WHERE id = ?", row.status, row.attempts, row.updatedAt, job.outbox.id);
}

function readRow(db, id) {
  return db.query("SELECT * FROM outbox WHERE id = ?", id)[0];
}
function readJob(db, id) {
  const row = db.query("SELECT * FROM jobs WHERE id = ?", id)[0];
  return row ? { ...row, job: JSON.parse(row.data_json) } : null;
}

function recorder(result) {
  const calls = [];
  return {
    calls,
    sender: async (entry, key) => {
      calls.push({ entry, key });
      return typeof result === "function" ? result(entry, key, calls.length) : result;
    },
  };
}

// --- claim ownership -------------------------------------------------------

test("claim is a compare-and-set: two writers cannot both own a stale row", async () => {
  const db = new SqliteD1();
  const job = makeJob();
  // Crash window: the row says `sending` but the job was never advanced.
  seed(db, job, { row: { status: "sending", attempts: 0, updatedAt: t(-11) } });
  const row = (await createD1OutboxStore(db).listDue(T0, 10, MAX_OUTBOX_ATTEMPTS))[0];
  assert.equal(row.status, "sending");

  const a = createD1OutboxStore(db);
  const b = createD1OutboxStore(db);
  const [tokenA, tokenB] = await Promise.all([a.claim(row, T0), b.claim(row, T0)]);
  assert.equal([tokenA, tokenB].filter(Boolean).length, 1, "exactly one writer may own the claim");
  db.close();
});

test("an expired claim's owner cannot overwrite the result of its successor", async () => {
  const db = new SqliteD1();
  const job = makeJob();
  seed(db, job, { row: { status: "sending", attempts: 0, updatedAt: t(-11) } });
  const store = createD1OutboxStore(db);
  const row = (await store.listDue(T0, 10, MAX_OUTBOX_ATTEMPTS))[0];

  const zombie = await store.claim(row, T0);
  assert.ok(zombie);
  // The zombie isolate stalls; 11 minutes later a recovery scan observes the
  // now-stale claim and takes ownership.
  const stale = { ...row, updatedAt: T0 };
  const recovered = createD1OutboxStore(db);
  const live = await recovered.claim(stale, t(11));
  assert.ok(live && live !== zombie);

  // The recovered owner finishes first.
  assert.equal(await recovered.finish(row.id, live, "captured", 1, t(11), null), true);
  // The zombie wakes up and tries to write a failure over the delivered row.
  assert.equal(await store.finish(row.id, zombie, "failed", 1, t(11), t(16), "late"), false);

  const final = readRow(db, row.id);
  assert.equal(final.status, "captured");
  assert.equal(final.claim_token, null);
  db.close();
});

test("claimed rows older than the stale window are recovered, newer ones are not", async () => {
  const db = new SqliteD1();
  const job = makeJob();
  seed(db, job, { row: { status: "sending", attempts: 0, updatedAt: t(-9) } });
  const store = createD1OutboxStore(db);
  assert.equal((await store.listDue(T0, 10, MAX_OUTBOX_ATTEMPTS)).length, 0, "9 minutes is not stale yet");
  assert.equal((await store.listDue(t(2), 10, MAX_OUTBOX_ATTEMPTS)).length, 1, "11 minutes is stale");
  db.close();
});

// --- atomic job + row save -------------------------------------------------

test("saveJob is atomic: a stale job version writes neither the job nor the row", async () => {
  const db = new SqliteD1();
  const job = makeJob();
  // Deliberately seed version 3 and save against version 2: `version + 1`
  // coincides with the current version, which a version-only row guard would
  // wrongly accept while the job update was a no-op.
  seed(db, job, { version: 3 });
  const store = createD1OutboxStore(db);
  const row = (await store.listDue(T0, 10, MAX_OUTBOX_ATTEMPTS))[0];
  const token = await store.claim(row, T0);
  assert.ok(token);

  const attempted = {
    ...job,
    status: "delivered",
    outbox: { ...job.outbox, status: "captured", attempts: 1, updatedAt: T0 },
  };
  const saved = await store.saveJob({ job: attempted, version: 2 }, attempted.outbox, {
    rowStatus: "captured", nextAttemptAt: null, token,
  });
  assert.equal(saved, false);
  assert.equal(readJob(db, job.id).version, 3);
  assert.equal(readJob(db, job.id).job.outbox.status, "queued");
  assert.equal(readRow(db, job.outbox.id).status, "sending", "the claim is left for the owner to release");
  assert.equal(readRow(db, job.outbox.id).attempts, 0);
  db.close();
});

test("saveJob is fenced: a stolen claim cannot write the job or the row", async () => {
  const db = new SqliteD1();
  const job = makeJob();
  seed(db, job, { version: 0 });
  const store = createD1OutboxStore(db);
  const row = (await store.listDue(T0, 10, MAX_OUTBOX_ATTEMPTS))[0];
  const token = await store.claim(row, T0);
  assert.ok(token);
  // Another writer steals the claim after the stale window.
  db.exec("UPDATE outbox SET claim_token = 'claim-other', updated_at = ? WHERE id = ?", t(11), row.id);

  const attempted = { ...job, outbox: { ...job.outbox, status: "captured", attempts: 1, updatedAt: T0 } };
  assert.equal(
    await store.saveJob({ job: attempted, version: 0 }, attempted.outbox, { rowStatus: "captured", nextAttemptAt: null, token }),
    false,
  );
  assert.equal(readJob(db, job.id).version, 0);
  assert.equal(readJob(db, job.id).job.outbox.status, "queued");
  db.close();
});

test("successful delivery advances the job and the row together and is not repeated", async () => {
  const db = new SqliteD1();
  const job = makeJob();
  seed(db, job);
  const store = createD1OutboxStore(db);
  const { calls, sender } = recorder({ ok: true, status: "captured" });

  const first = await processOutbox({ store, sender, nowIso: T0 });
  assert.deepEqual(first, { scanned: 1, sent: 0, captured: 1, failed: 0, exhausted: 0, superseded: 0, conflicts: 0 });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].key, job.outbox.id, "the provider idempotency key is the row id");

  const after = readJob(db, job.id);
  assert.equal(after.job.outbox.status, "captured");
  assert.equal(after.job.outbox.attempts, 1);
  assert.equal(after.version, 1);
  const row = readRow(db, job.outbox.id);
  assert.equal(row.status, "captured");
  assert.equal(row.claim_token, null);

  const second = await processOutbox({ store, sender, nowIso: t(1) });
  assert.equal(second.scanned, 0);
  assert.equal(calls.length, 1, "a delivered row is never scanned again");
  db.close();
});

// --- enqueue (admin transition) --------------------------------------------

test("enqueue creates the row and advances the job in one transaction", async () => {
  const db = new SqliteD1();
  const base = makeJob(undefined, { outbox: null });
  seed(db, base);
  const store = createD1OutboxStore(db);
  // The admin transition's resulting job already carries the new entry.
  const entry = {
    id: `${base.id}-r1`, to: "buyer@example.test", subject: "s", body: "b", link: "l",
    status: "queued", attempts: 0, createdAt: T0, updatedAt: T0,
  };
  const job = { ...base, outbox: entry };
  assert.equal(await store.enqueue({ job, version: 0 }, entry, null), true);
  assert.equal(readJob(db, base.id).version, 1);
  assert.equal(readRow(db, entry.id).status, "queued");

  const { calls, sender } = recorder({ ok: true, status: "captured" });
  const run = await processOutbox({ store, sender, nowIso: T0 });
  assert.equal(run.captured, 1);
  assert.equal(calls.length, 1);
  db.close();
});

test("enqueue against a stale job version writes neither row nor job", async () => {
  const db = new SqliteD1();
  const base = makeJob(undefined, { outbox: null });
  seed(db, base, { version: 4 });
  const store = createD1OutboxStore(db);
  const entry = {
    id: `${base.id}-r1`, to: "buyer@example.test", subject: "s", body: "b", link: "l",
    status: "queued", attempts: 0, createdAt: T0, updatedAt: T0,
  };
  const job = { ...base, outbox: entry };
  assert.equal(await store.enqueue({ job, version: 3 }, entry, null), false);
  assert.equal(readJob(db, base.id).version, 4);
  assert.equal(db.query("SELECT * FROM outbox WHERE id = ?", entry.id).length, 0);
  db.close();
});

test("enqueue never overwrites a row that a delivery worker is sending", async () => {
  const db = new SqliteD1();
  const job = makeJob();
  seed(db, job);
  const store = createD1OutboxStore(db);
  const row = (await store.listDue(T0, 10, MAX_OUTBOX_ATTEMPTS))[0];
  const token = await store.claim(row, T0);
  assert.ok(token);

  const requeued = { ...job, outbox: { ...job.outbox, status: "queued", attempts: 0, updatedAt: t(1) } };
  // The admin transition reports a conflict instead of silently dropping the
  // requeue or clobbering the in-flight row.
  assert.equal(await store.enqueue({ job: requeued, version: 0 }, requeued.outbox, null), false);
  const rowAfter = readRow(db, job.outbox.id);
  assert.equal(rowAfter.status, "sending");
  assert.equal(rowAfter.claim_token, token);
  assert.equal(readJob(db, job.id).version, 0, "the refused enqueue leaves the job untouched");
  db.close();
});

// --- competing writers -----------------------------------------------------

test("two concurrent scanners deliver each due row exactly once", async () => {
  const db = new SqliteD1();
  const jobs = [];
  for (let i = 1; i <= 5; i += 1) {
    const job = makeJob(`job-00000000-0000-4000-8000-00000000000${i}`, {
      outbox: { updatedAt: t(-5 + i / 10) },
    });
    jobs.push(job);
    seed(db, job);
  }
  const a = createD1OutboxStore(db);
  const b = createD1OutboxStore(db);
  const { calls, sender } = recorder({ ok: true, status: "captured" });

  const [ra, rb] = await Promise.all([
    processOutbox({ store: a, sender, nowIso: T0 }),
    processOutbox({ store: b, sender, nowIso: T0 }),
  ]);
  // Both scanners may see all five rows, but exactly five deliveries happen and
  // every other attempt is rejected by the claim.
  assert.equal(ra.captured + rb.captured, 5);
  assert.equal(ra.conflicts + rb.conflicts, 5);
  assert.equal(calls.length, 5, "every row is delivered once, never twice");
  assert.equal(new Set(calls.map((c) => c.key)).size, 5);
  for (const job of jobs) assert.equal(readJob(db, job.id).job.outbox.status, "captured");
  db.close();
});

test("a crash after claiming is recovered by the next stale scan without a duplicate", async () => {
  const db = new SqliteD1();
  const job = makeJob();
  seed(db, job);
  const store = createD1OutboxStore(db);
  const row = (await store.listDue(T0, 10, MAX_OUTBOX_ATTEMPTS))[0];

  // Isolate A claims, then dies before sending anything.
  const deadToken = await store.claim(row, T0);
  assert.ok(deadToken);
  const { calls, sender } = recorder({ ok: true, status: "captured" });

  // The next cron run 11 minutes later recovers the row and delivers it once.
  const run = await processOutbox({ store, sender, nowIso: t(11) });
  assert.equal(run.captured, 1);
  assert.equal(calls.length, 1);
  // The dead isolate's token is now worthless.
  assert.equal(await store.finish(row.id, deadToken, "failed", 1, t(11), t(16), "zombie"), false);
  assert.equal(readRow(db, job.outbox.id).status, "captured");
  db.close();
});

// --- revision and terminal states -----------------------------------------

test("a row whose job moved to a newer revision is superseded, never delivered", async () => {
  const db = new SqliteD1();
  const job = makeJob();
  seed(db, job);
  const store = createD1OutboxStore(db);
  const row = (await store.listDue(T0, 10, MAX_OUTBOX_ATTEMPTS))[0];

  // Regeneration bumps the revision and replaces the outbox entry.
  const revised = { ...job, revision: 2, previewExpiresAt: t(60 * 24 * 14) };
  db.exec(
    "UPDATE jobs SET revision = 2, version = version + 1, data_json = ? WHERE id = ?",
    JSON.stringify(revised), job.id,
  );

  const { calls, sender } = recorder({ ok: true, status: "captured" });
  const result = await deliverOutboxRow({ store, sender, row, nowIso: T0 });
  assert.equal(result.outcome, "superseded");
  assert.equal(calls.length, 0, "an old revision is never emailed");
  assert.equal(readRow(db, row.id).status, "superseded");
  db.close();
});

test("a job already terminal in its JSON is reconciled without a second send", async () => {
  const db = new SqliteD1();
  const job = makeJob(undefined, { outbox: { status: "sent", attempts: 1 } });
  seed(db, job);
  // The row lagged behind: still queued even though the job says sent.
  db.exec("UPDATE outbox SET status = 'queued' WHERE id = ?", job.outbox.id);
  const store = createD1OutboxStore(db);
  const { calls, sender } = recorder({ ok: true, status: "captured" });

  const run = await processOutbox({ store, sender, nowIso: T0 });
  assert.equal(run.scanned, 1);
  assert.equal(calls.length, 0);
  assert.equal(readRow(db, job.outbox.id).status, "sent");
  db.close();
});

// --- bounded retries -------------------------------------------------------

test("retries are bounded at MAX_OUTBOX_ATTEMPTS with exponential backoff", async () => {
  const db = new SqliteD1();
  const job = makeJob();
  seed(db, job);
  const store = createD1OutboxStore(db);
  const { calls, sender } = recorder({ ok: false, error: "provider unavailable" });

  const dueTimes = [];
  let now = T0;
  for (let i = 0; i < 10; i += 1) {
    const due = await store.listDue(now, 10, MAX_OUTBOX_ATTEMPTS);
    if (due.length === 0) {
      // Jump past the recorded backoff window.
      const row = readRow(db, job.outbox.id);
      if (!row.next_attempt_at) break;
      now = row.next_attempt_at;
      continue;
    }
    dueTimes.push(now);
    const result = await processOutbox({ store, sender, nowIso: now });
    assert.ok(result.failed + result.exhausted <= 1);
    const row = readRow(db, job.outbox.id);
    if (row.status === "exhausted") break;
    assert.equal(row.next_attempt_at, backoffIso(now, row.attempts), "backoff is 5/10/20/40/60 minutes");
  }

  assert.equal(calls.length, MAX_OUTBOX_ATTEMPTS);
  assert.equal(dueTimes.length, MAX_OUTBOX_ATTEMPTS);
  const finalRow = readRow(db, job.outbox.id);
  assert.equal(finalRow.status, "exhausted");
  assert.equal(finalRow.attempts, MAX_OUTBOX_ATTEMPTS);
  assert.equal(finalRow.claim_token, null);
  assert.equal(readJob(db, job.id).job.outbox.attempts, MAX_OUTBOX_ATTEMPTS);
  assert.equal(readJob(db, job.id).job.outbox.status, "failed");

  // Terminal: further scans never select it again.
  assert.equal((await store.listDue(t(60 * 24), 10, MAX_OUTBOX_ATTEMPTS)).length, 0);
  db.close();
});

test("retry backoff gates the scan until the recorded time", async () => {
  const db = new SqliteD1();
  const job = makeJob();
  seed(db, job);
  const store = createD1OutboxStore(db);
  const { sender } = recorder({ ok: false, error: "nope" });

  await processOutbox({ store, sender, nowIso: T0 });
  const row = readRow(db, job.outbox.id);
  assert.equal(row.status, "failed");
  assert.equal(row.next_attempt_at, t(5));
  assert.equal((await store.listDue(t(4), 10, MAX_OUTBOX_ATTEMPTS)).length, 0);
  assert.equal((await store.listDue(t(5), 10, MAX_OUTBOX_ATTEMPTS)).length, 1);
  db.close();
});
