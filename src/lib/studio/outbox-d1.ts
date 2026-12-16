// D1 adapter for the durable outbox.
//
// The SQL lives here, not in the Worker, so the exact statements used in
// production are the ones an integration test runs against a real SQLite
// engine (see scripts/studio/test-outbox-sqlite.mjs).
//
// Ownership model:
//  - `claim` is a compare-and-set on (status, attempts, updated_at) that also
//    writes a random `claim_token`. A second writer that scanned the same
//    stale row can only claim it after the first writer's token is replaced,
//    so exactly one writer owns a delivery at a time.
//  - `finish` and `saveJob` are both fenced on that token. A writer whose
//    claim was stolen (or whose isolate died and was recovered elsewhere)
//    cannot overwrite the row or the job.
//  - `saveJob` writes the job (optimistic lock on `version`) and the outbox
//    row in one D1 batch, which D1 executes as a single transaction. Either
//    both land or neither does, so a crash cannot leave a sent delivery
//    recorded only in the job or only in the outbox.
import type { OutboxJobRecord, OutboxRow, OutboxRowStatus, OutboxStore } from "./outbox.ts";

/** The small part of the D1 API this adapter needs (also satisfied by node:sqlite test doubles). */
export interface D1Meta {
  changes?: number;
}
export interface D1Result<T = unknown> {
  results?: T[];
  success?: boolean;
  meta?: D1Meta;
}
export interface D1Statement {
  bind(...values: unknown[]): D1Statement;
  first<T = unknown>(): Promise<T | null>;
  all<T = unknown>(): Promise<D1Result<T>>;
  run(): Promise<D1Result>;
}
export interface D1Like {
  prepare(sql: string): D1Statement;
  batch(statements: D1Statement[]): Promise<D1Result[]>;
}

interface OutboxRowDb {
  id: string;
  job_id: string;
  revision: number;
  status: string;
  attempts: number;
  updated_at: string;
}
interface JobRowDb {
  id: string;
  version: number;
  data_json: string;
}

/** A claim older than this is considered abandoned by a crashed isolate. */
export const STALE_CLAIM_MS = 10 * 60_000;

const LIST_DUE_SQL =
  "SELECT id, job_id, revision, status, attempts, updated_at FROM outbox " +
  "WHERE ((status IN ('queued','failed') AND attempts < ? AND (next_attempt_at IS NULL OR next_attempt_at <= ?)) " +
  "OR (status = 'sending' AND updated_at < ?)) " +
  "ORDER BY updated_at ASC, id ASC LIMIT ?";

const CLAIM_SQL =
  "UPDATE outbox SET status = 'sending', claim_token = ?, updated_at = ? " +
  "WHERE id = ? AND status = ? AND attempts = ? AND updated_at = ?";

const FINISH_SQL =
  "UPDATE outbox SET status = ?, attempts = ?, updated_at = ?, next_attempt_at = ?, last_error = ?, claim_token = NULL " +
  "WHERE id = ? AND claim_token = ?";

// The job update only lands while the caller still owns the outbox claim; the
// row write is gated on the post-update job version so the pair stays
// consistent inside the batch transaction.
const SAVE_JOB_SQL =
  "UPDATE jobs SET status = ?, revision = ?, version = version + 1, data_json = ? " +
  "WHERE id = ? AND version = ? AND EXISTS (SELECT 1 FROM outbox WHERE id = ? AND claim_token = ?)";

// The row write is gated on the job's post-update version *and* exact content.
// The version alone is not enough: a stale writer whose `version + 1` happens
// to equal the current version would otherwise clobber the row while its job
// update was a no-op. Requiring the new payload means the row is only written
// when the job already holds exactly what this transaction intended to save.
const SAVE_ROW_SQL =
  "INSERT INTO outbox (id, job_id, revision, to_addr, status, attempts, created_at, updated_at, next_attempt_at, last_error) " +
  "SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ? " +
  "WHERE EXISTS (SELECT 1 FROM jobs WHERE id = ? AND version = ? AND data_json = ?) " +
  "ON CONFLICT(id) DO UPDATE SET status = excluded.status, attempts = excluded.attempts, " +
  "updated_at = excluded.updated_at, next_attempt_at = excluded.next_attempt_at, " +
  "last_error = excluded.last_error, claim_token = NULL " +
  "WHERE outbox.claim_token = ?";

// Admin transition enqueue: the job update is the serialisation point. It
// refuses while a delivery worker holds the row, and the row write that
// follows is gated on the job's new version + payload, so a refused job update
// can never be accompanied by a row write.
const ENQUEUE_JOB_SQL =
  "UPDATE jobs SET status = ?, revision = ?, version = version + 1, data_json = ? " +
  "WHERE id = ? AND version = ? AND NOT EXISTS (SELECT 1 FROM outbox WHERE id = ? AND status = 'sending')";
const ENQUEUE_ROW_SQL =
  "INSERT INTO outbox (id, job_id, revision, to_addr, status, attempts, created_at, updated_at, next_attempt_at, last_error) " +
  "SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ? " +
  "WHERE EXISTS (SELECT 1 FROM jobs WHERE id = ? AND version = ? AND data_json = ?) " +
  "ON CONFLICT(id) DO UPDATE SET status = excluded.status, attempts = excluded.attempts, " +
  "updated_at = excluded.updated_at, next_attempt_at = excluded.next_attempt_at, " +
  "last_error = excluded.last_error " +
  "WHERE outbox.status <> 'sending'";

function newClaimToken(): string {
  return `claim-${crypto.randomUUID()}`;
}

export function createD1OutboxStore(db: D1Like): OutboxStore {
  return {
    async listDue(nowIso, limit, maxAttempts) {
      const staleBefore = new Date(new Date(nowIso).getTime() - STALE_CLAIM_MS).toISOString();
      const rows = await db.prepare(LIST_DUE_SQL).bind(maxAttempts, nowIso, staleBefore, limit).all<OutboxRowDb>();
      return (rows.results ?? []).map((r) => ({
        id: r.id,
        jobId: r.job_id,
        revision: r.revision,
        status: r.status,
        attempts: r.attempts,
        updatedAt: r.updated_at,
      }));
    },

    async loadJob(jobId) {
      const row = await db.prepare("SELECT id, version, data_json FROM jobs WHERE id = ?").bind(jobId).first<JobRowDb>();
      if (!row) return null;
      const record: OutboxJobRecord = { job: JSON.parse(row.data_json), version: row.version };
      return record;
    },

    async claim(row: OutboxRow, nowIso) {
      const token = newClaimToken();
      const res = await db
        .prepare(CLAIM_SQL)
        .bind(token, nowIso, row.id, row.status, row.attempts, row.updatedAt)
        .run();
      return (res.meta?.changes ?? 0) === 1 ? token : null;
    },

    async finish(rowId, token, status, attempts, updatedAt, nextAttemptAt, error) {
      const res = await db
        .prepare(FINISH_SQL)
        .bind(status, attempts, updatedAt, nextAttemptAt, error ?? null, rowId, token)
        .run();
      return (res.meta?.changes ?? 0) === 1;
    },

    async saveJob(record, outbox, opts) {
      const job = record.job;
      const dataJson = JSON.stringify(job);
      const results = await db.batch([
        db
          .prepare(SAVE_JOB_SQL)
          .bind(job.status, job.revision, dataJson, job.id, record.version, outbox.id, opts.token),
        db
          .prepare(SAVE_ROW_SQL)
          .bind(
            outbox.id,
            job.id,
            job.revision,
            outbox.to,
            opts.rowStatus,
            outbox.attempts,
            outbox.createdAt,
            outbox.updatedAt,
            opts.nextAttemptAt,
            outbox.error ?? null,
            job.id,
            record.version + 1,
            dataJson,
            opts.token,
          ),
      ]);
      return (results[0]?.meta?.changes ?? 0) === 1;
    },

    async enqueue(record, outbox, nextAttemptAt) {
      const job = record.job;
      const dataJson = JSON.stringify(job);
      const results = await db.batch([
        db
          .prepare(ENQUEUE_JOB_SQL)
          .bind(job.status, job.revision, dataJson, job.id, record.version, outbox.id),
        db
          .prepare(ENQUEUE_ROW_SQL)
          .bind(
            outbox.id,
            job.id,
            job.revision,
            outbox.to,
            outbox.status,
            outbox.attempts,
            outbox.createdAt,
            outbox.updatedAt,
            nextAttemptAt,
            outbox.error ?? null,
            job.id,
            record.version + 1,
            dataJson,
          ),
      ]);
      return (results[0]?.meta?.changes ?? 0) === 1;
    },
  };
}

export type { OutboxRowStatus };
