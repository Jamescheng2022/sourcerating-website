// Durable outbox processing, storage-agnostic.
//
// The previous implementation dispatched an email before the optimistic-lock
// update, kept exhausted rows in the same `failed` bucket that the bounded
// scan selected, and replayed whatever outbox happened to be on the job even
// when the row belonged to an older revision. This module makes those rules
// explicit and testable:
//
//  - the scan only receives retryable rows for the current revision;
//  - a row is claimed with a compare-and-set before any state is read, and the
//    claim returns an ownership token that every later write must present, so
//    two isolates recovering the same stale row cannot both deliver it;
//  - the job and row are saved together, fenced by that token;
//  - exhausted and superseded rows leave the retry set permanently;
//  - every send carries the row id as an idempotency key.
import { MAX_OUTBOX_ATTEMPTS, type OutboxEntry, type StudioJob } from "./core.ts";

export type OutboxRowStatus =
  | "queued"
  | "failed"
  | "sending"
  | "captured"
  | "sent"
  | "exhausted"
  | "superseded";

export interface OutboxRow {
  id: string;
  jobId: string;
  revision: number;
  status: string;
  attempts: number;
  updatedAt: string;
}

export interface OutboxJobRecord {
  job: StudioJob;
  version: number;
}

/**
 * Storage contract for the durable outbox. Implementations must make `claim`
 * a compare-and-set (status + attempts + updated_at) that returns a unique
 * ownership token, and must reject `finish`/`saveJob` writes that do not carry
 * the current token. `saveJob` must save the job (optimistic lock) and the
 * outbox row atomically.
 */
export interface OutboxStore {
  /** Retryable rows only: attempts < maxAttempts, due now, oldest first. */
  listDue(nowIso: string, limit: number, maxAttempts: number): Promise<OutboxRow[]>;
  loadJob(jobId: string): Promise<OutboxJobRecord | null>;
  /** Compare-and-set claim; returns the ownership token, or null if lost. */
  claim(row: OutboxRow, nowIso: string): Promise<string | null>;
  /** Fenced write for a claimed row; returns false if the claim was stolen. */
  finish(
    rowId: string,
    token: string,
    status: OutboxRowStatus,
    attempts: number,
    updatedAt: string,
    nextAttemptAt: string | null,
    error?: string,
  ): Promise<boolean>;
  /** Atomic job + row save, fenced by the claim token. */
  saveJob(
    record: OutboxJobRecord,
    outbox: OutboxEntry,
    opts: { rowStatus: OutboxRowStatus; nextAttemptAt: string | null; token: string },
  ): Promise<boolean>;
  /**
   * Atomic job save + outbox row creation/re-queue, for an admin transition
   * that produces a new entry (deliver, retry-email). There is no claim yet;
   * the job's optimistic lock is the serialisation point. A row that another
   * writer is currently sending is never overwritten.
   */
  enqueue(record: OutboxJobRecord, outbox: OutboxEntry, nextAttemptAt: string | null): Promise<boolean>;
}

export type OutboxDelivery = { ok: true; status: "sent" | "captured" } | { ok: false; error: string };

/** Sends one queued entry. `idempotencyKey` must be forwarded to the provider. */
export type OutboxSender = (entry: OutboxEntry, idempotencyKey: string) => Promise<OutboxDelivery>;

export type OutboxOutcome = "sent" | "captured" | "failed" | "exhausted" | "superseded" | "conflict" | "terminal";

export interface OutboxRunResult {
  scanned: number;
  sent: number;
  captured: number;
  failed: number;
  exhausted: number;
  superseded: number;
  conflicts: number;
}

export function outboxIdForRevision(jobId: string, revision: number): string {
  return `${jobId}-r${revision}`;
}

export function outboxRowFor(job: StudioJob): OutboxRow | null {
  if (!job.outbox) return null;
  return {
    id: job.outbox.id,
    jobId: job.id,
    revision: job.revision,
    status: job.outbox.status,
    attempts: job.outbox.attempts,
    updatedAt: job.outbox.updatedAt,
  };
}

/** Bounded exponential backoff: 5 min, 10, 20, 40, capped at 60 min. */
export function backoffIso(nowIso: string, attempts: number): string {
  const minutes = Math.min(60, 5 * 2 ** Math.max(0, attempts - 1));
  return new Date(new Date(nowIso).getTime() + minutes * 60_000).toISOString();
}

function describeError(error: unknown): string {
  return error instanceof Error ? error.message : "send failed";
}

/**
 * Processes one candidate row.
 *
 * Order matters: the claim is taken before the job is read, so every state
 * write in this function is fenced by a token that only this call holds. A
 * delivery whose claim expired is recovered by a later scan; if the job moved
 * on to a newer revision in the meantime, the recovered row is marked
 * superseded instead of being delivered.
 */
export async function deliverOutboxRow(opts: {
  store: OutboxStore;
  sender: OutboxSender;
  row: OutboxRow;
  nowIso: string;
}): Promise<{ outcome: OutboxOutcome; entry?: OutboxEntry }> {
  const { store, sender, row, nowIso } = opts;
  const token = await store.claim(row, nowIso);
  if (!token) return { outcome: "conflict" };

  const record = await store.loadJob(row.jobId);
  if (!record) {
    await store.finish(row.id, token, "superseded", row.attempts, nowIso, null, "Job no longer exists.");
    return { outcome: "superseded" };
  }
  const { job } = record;
  if (!job.outbox || job.outbox.id !== row.id || job.revision !== row.revision) {
    await store.finish(row.id, token, "superseded", row.attempts, nowIso, null, "Outbox entry belongs to a superseded revision.");
    return { outcome: "superseded" };
  }
  if (job.outbox.status === "captured" || job.outbox.status === "sent") {
    await store.finish(row.id, token, job.outbox.status, job.outbox.attempts, nowIso, null);
    return { outcome: "terminal", entry: job.outbox };
  }
  if (row.attempts >= MAX_OUTBOX_ATTEMPTS) {
    await store.finish(row.id, token, "exhausted", row.attempts, nowIso, null, "Max attempts exhausted.");
    return { outcome: "exhausted", entry: job.outbox };
  }

  const attempt = row.attempts + 1;
  let delivery: OutboxDelivery;
  try {
    delivery = await sender({ ...job.outbox, attempts: attempt, updatedAt: nowIso }, row.id);
  } catch (error) {
    delivery = { ok: false, error: describeError(error) };
  }
  const exhausted = !delivery.ok && attempt >= MAX_OUTBOX_ATTEMPTS;
  const nextAttemptAt = delivery.ok || exhausted ? null : backoffIso(nowIso, attempt);
  const updated: OutboxEntry = {
    ...job.outbox,
    status: delivery.ok ? delivery.status : "failed",
    attempts: attempt,
    updatedAt: nowIso,
    error: delivery.ok ? undefined : delivery.error,
    nextAttemptAt: nextAttemptAt ?? undefined,
  };

  const saved = await store.saveJob(
    { job: { ...record.job, outbox: updated }, version: record.version },
    updated,
    { rowStatus: delivery.ok ? delivery.status : exhausted ? "exhausted" : "failed", nextAttemptAt, token },
  );
  if (!saved) {
    // The claim (or the job version) moved while mail was in flight. Release
    // the row for a later attempt; the provider idempotency key prevents a
    // duplicate if the delivery actually reached the provider.
    const released = await store.finish(
      row.id,
      token,
      exhausted ? "exhausted" : "failed",
      attempt,
      nowIso,
      exhausted ? null : backoffIso(nowIso, attempt),
      "Optimistic-lock conflict while saving the delivery result.",
    );
    return { outcome: released ? "conflict" : "terminal", entry: updated };
  }
  return { outcome: delivery.ok ? delivery.status : exhausted ? "exhausted" : "failed", entry: updated };
}

/** Bounded retry scan used by the scheduled handler. */
export async function processOutbox(opts: {
  store: OutboxStore;
  sender: OutboxSender;
  nowIso: string;
  limit?: number;
}): Promise<OutboxRunResult> {
  const limit = opts.limit ?? 20;
  const rows = await opts.store.listDue(opts.nowIso, limit, MAX_OUTBOX_ATTEMPTS);
  const result: OutboxRunResult = { scanned: 0, sent: 0, captured: 0, failed: 0, exhausted: 0, superseded: 0, conflicts: 0 };
  for (const row of rows.slice(0, limit)) {
    const { outcome } = await deliverOutboxRow({ store: opts.store, sender: opts.sender, row, nowIso: opts.nowIso });
    result.scanned += 1;
    if (outcome === "sent") result.sent += 1;
    else if (outcome === "captured") result.captured += 1;
    else if (outcome === "failed") result.failed += 1;
    else if (outcome === "exhausted") result.exhausted += 1;
    else if (outcome === "superseded") result.superseded += 1;
    else if (outcome === "conflict") result.conflicts += 1;
  }
  return result;
}
