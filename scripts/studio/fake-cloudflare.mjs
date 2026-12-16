// Minimal in-memory D1 + R2 test doubles for the staging Worker.
//
// These implement exactly the statements the Worker uses (asserted by the
// tests), including the conditional/optimistic-lock semantics that the durable
// outbox and job store depend on. They are deliberately strict: an
// unrecognised statement throws instead of silently returning no rows, so a
// query that drifts away from the tested set fails the suite.

function normalize(sql) {
  return sql.replace(/\s+/g, " ").trim();
}

class Statement {
  constructor(db, sql, args = []) {
    this.db = db;
    this.sql = normalize(sql);
    this.args = args;
  }

  bind(...args) {
    return new Statement(this.db, this.sql, args);
  }

  async first() {
    const rows = this.db.execute(this.sql, this.args, "all");
    return rows.length ? rows[0] : null;
  }

  async all() {
    return { results: this.db.execute(this.sql, this.args, "all"), meta: { changes: 0 } };
  }

  async run() {
    const changes = this.db.execute(this.sql, this.args, "run");
    return { meta: { changes } };
  }
}

export class FakeD1 {
  constructor(seed = {}) {
    this.jobs = new Map((seed.jobs ?? []).map((j) => [j.id, { ...j }]));
    this.outbox = new Map((seed.outbox ?? []).map((r) => [r.id, { ...r }]));
    this.files = new Map();
    this.loginAttempts = [];
    this.executed = [];
  }

  prepare(sql) {
    return new Statement(this, sql);
  }

  async batch(statements) {
    // D1 runs a batch sequentially inside one transaction; these doubles keep
    // that ordering so the EXISTS guard sees the post-update version.
    const results = [];
    for (const stmt of statements) {
      const changes = this.execute(stmt.sql, stmt.args, "run");
      results.push({ meta: { changes } });
    }
    return results;
  }

  jobRow(id) {
    return this.jobs.get(id) ?? null;
  }

  execute(sqlRaw, args, mode) {
    const sql = normalize(sqlRaw);
    this.executed.push(sql);

    // ---- jobs ----
    if (sql === "SELECT * FROM jobs WHERE id = ?") {
      const row = this.jobs.get(args[0]);
      return row ? [{ ...row }] : [];
    }
    if (sql === "SELECT id, version, data_json FROM jobs WHERE id = ?") {
      const row = this.jobs.get(args[0]);
      return row ? [{ id: row.id, version: row.version, data_json: row.data_json }] : [];
    }
    if (sql === "SELECT data_json FROM jobs WHERE message_id = ?") {
      for (const row of this.jobs.values()) if (row.message_id === args[0]) return [{ data_json: row.data_json }];
      return [];
    }
    if (sql.startsWith("INSERT INTO jobs (id, message_id, status, revision, version, data_json, created_at, delete_after) VALUES")) {
      const [id, messageId, status, revision, dataJson, createdAt, deleteAfter] = args;
      for (const row of this.jobs.values()) {
        if (row.message_id === messageId) throw new Error("UNIQUE constraint failed: jobs.message_id");
      }
      this.jobs.set(id, { id, message_id: messageId, status, revision, version: 0, data_json: dataJson, created_at: createdAt, delete_after: deleteAfter });
      return 1;
    }
    if (sql === "UPDATE jobs SET status = ?, revision = ?, version = version + 1, data_json = ? WHERE id = ? AND version = ?") {
      const [status, revision, dataJson, id, version] = args;
      const row = this.jobs.get(id);
      if (!row || row.version !== version) return 0;
      Object.assign(row, { status, revision, version: row.version + 1, data_json: dataJson });
      return 1;
    }
    if (sql === "UPDATE jobs SET status = ?, revision = ?, version = version + 1, data_json = ? WHERE id = ? AND version = ? AND EXISTS (SELECT 1 FROM outbox WHERE id = ? AND claim_token = ?)") {
      const [status, revision, dataJson, id, version, outboxId, token] = args;
      const row = this.jobs.get(id);
      const outboxRow = this.outbox.get(outboxId);
      if (!row || row.version !== version || !outboxRow || outboxRow.claim_token !== token) return 0;
      Object.assign(row, { status, revision, version: row.version + 1, data_json: dataJson });
      return 1;
    }
    if (sql === "UPDATE jobs SET status = ?, revision = ?, version = version + 1, data_json = ? WHERE id = ? AND version = ? AND NOT EXISTS (SELECT 1 FROM outbox WHERE id = ? AND status = 'sending')") {
      const [status, revision, dataJson, id, version, outboxId] = args;
      const row = this.jobs.get(id);
      const sending = this.outbox.get(outboxId)?.status === "sending";
      if (!row || row.version !== version || sending) return 0;
      Object.assign(row, { status, revision, version: row.version + 1, data_json: dataJson });
      return 1;
    }
    if (sql === "SELECT id FROM jobs WHERE delete_after < ? LIMIT 50") {
      return [...this.jobs.values()]
        .filter((r) => r.delete_after < args[0])
        .slice(0, 50)
        .map((r) => ({ id: r.id }));
    }
    if (sql === "SELECT data_json FROM jobs ORDER BY created_at DESC LIMIT 100") {
      return [...this.jobs.values()]
        .sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
        .slice(0, 100)
        .map((r) => ({ data_json: r.data_json }));
    }
    if (sql === "DELETE FROM jobs WHERE id = ?") {
      return this.jobs.delete(args[0]) ? 1 : 0;
    }

    // ---- files ----
    if (sql.startsWith("INSERT OR REPLACE INTO files")) {
      const [jobId, name, mime, size, createdAt] = args;
      this.files.set(`${jobId}/${name}`, { job_id: jobId, name, mime, size, created_at: createdAt });
      return 1;
    }
    if (sql === "DELETE FROM files WHERE job_id = ?") {
      let n = 0;
      for (const [key, v] of this.files) if (v.job_id === args[0]) { this.files.delete(key); n++; }
      return n;
    }

    // ---- outbox ----
    if (sql.startsWith("SELECT id, job_id, revision, status, attempts, updated_at FROM outbox")) {
      const [maxAttempts, nowIso, staleBefore, limit] = args;
      const due = [...this.outbox.values()].filter((r) => {
        const retryable = ["queued", "failed"].includes(r.status)
          && r.attempts < maxAttempts
          && (!r.next_attempt_at || r.next_attempt_at <= nowIso);
        const stuck = r.status === "sending" && r.updated_at < staleBefore;
        return retryable || stuck;
      });
      due.sort((a, b) => (a.updated_at < b.updated_at ? -1 : a.updated_at > b.updated_at ? 1 : a.id < b.id ? -1 : 1));
      return due.slice(0, limit).map((r) => ({
        id: r.id, job_id: r.job_id, revision: r.revision, status: r.status, attempts: r.attempts, updated_at: r.updated_at,
      }));
    }
    if (sql === "UPDATE outbox SET status = 'sending', claim_token = ?, updated_at = ? WHERE id = ? AND status = ? AND attempts = ? AND updated_at = ?") {
      const [token, updatedAt, id, status, attempts, observedUpdatedAt] = args;
      const row = this.outbox.get(id);
      if (!row || row.status !== status || row.attempts !== attempts || row.updated_at !== observedUpdatedAt) return 0;
      Object.assign(row, { status: "sending", claim_token: token, updated_at: updatedAt });
      return 1;
    }
    if (sql === "UPDATE outbox SET status = ?, attempts = ?, updated_at = ?, next_attempt_at = ?, last_error = ?, claim_token = NULL WHERE id = ? AND claim_token = ?") {
      const [status, attempts, updatedAt, nextAttemptAt, lastError, id, token] = args;
      const row = this.outbox.get(id);
      if (!row || row.claim_token !== token) return 0;
      Object.assign(row, { status, attempts, updated_at: updatedAt, next_attempt_at: nextAttemptAt ?? null, last_error: lastError ?? null, claim_token: null });
      return 1;
    }
    if (sql.startsWith("INSERT INTO outbox (id, job_id, revision, to_addr, status, attempts, created_at, updated_at, next_attempt_at, last_error) SELECT")) {
      // Both variants are gated on the job's post-update version + payload.
      // saveJob additionally fences the row write on the caller's claim token;
      // enqueue refuses to overwrite a row a delivery worker is sending.
      const fenced = sql.includes("last_error = excluded.last_error, claim_token = NULL");
      const [id, jobId, revision, to, status, attempts, createdAt, updatedAt, nextAttemptAt, lastError] = args;
      const guardJobId = args[10];
      const guardVersion = args[11];
      const guardDataJson = args[12];
      const guard = this.jobs.get(guardJobId);
      if (!guard || guard.id !== jobId || guard.version !== guardVersion || guard.data_json !== guardDataJson) return 0;
      const existing = this.outbox.get(id);
      if (existing) {
        if (fenced) {
          if (existing.claim_token !== args[13]) return 0;
        } else if (existing.status === "sending") {
          return 0;
        }
        Object.assign(existing, {
          status, attempts, updated_at: updatedAt, next_attempt_at: nextAttemptAt ?? null,
          last_error: lastError ?? null, ...(fenced ? { claim_token: null } : {}),
        });
        return 1;
      }
      this.outbox.set(id, {
        id, job_id: jobId, revision, to_addr: to, status, attempts,
        created_at: createdAt, updated_at: updatedAt, next_attempt_at: nextAttemptAt ?? null,
        last_error: lastError ?? null, claim_token: null,
      });
      return 1;
    }
    if (sql === "DELETE FROM outbox WHERE job_id = ?") {
      let n = 0;
      for (const [key, v] of this.outbox) if (v.job_id === args[0]) { this.outbox.delete(key); n++; }
      return n;
    }

    // ---- login attempts ----
    if (sql === "SELECT COUNT(*) AS c FROM login_attempts WHERE ip = ? AND ts > ?") {
      return [{ c: this.loginAttempts.filter((r) => r.ip === args[0] && r.ts > args[1]).length }];
    }
    if (sql === "INSERT INTO login_attempts (ip, ts) VALUES (?, ?)") {
      this.loginAttempts.push({ ip: args[0], ts: args[1] });
      return 1;
    }
    if (sql === "DELETE FROM login_attempts WHERE ts < ?") {
      const before = this.loginAttempts.length;
      this.loginAttempts = this.loginAttempts.filter((r) => r.ts >= args[0]);
      return before - this.loginAttempts.length;
    }

    throw new Error(`FakeD1: unsupported statement: ${sql}`);
  }
}

export class FakeR2 {
  constructor() {
    this.objects = new Map();
  }

  async put(key, bytes, options = {}) {
    this.objects.set(key, { bytes, metadata: options.httpMetadata ?? null });
  }

  async get(key) {
    const obj = this.objects.get(key);
    if (!obj) return null;
    return { body: new Response(obj.bytes).body, httpMetadata: obj.metadata };
  }

  async delete(key) {
    this.objects.delete(key);
  }

  async list({ prefix = "" } = {}) {
    return { objects: [...this.objects.keys()].filter((k) => k.startsWith(prefix)).map((key) => ({ key })) };
  }
}
