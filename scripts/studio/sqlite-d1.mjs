// A D1 double backed by a real SQLite engine (node:sqlite), not by hand-written
// JavaScript table logic.
//
// It applies the checked-in staging migrations verbatim, then implements the
// small D1 surface the Worker uses. `batch()` runs inside BEGIN/COMMIT, which
// is the documented D1 behaviour, so optimistic-lock tests exercise real
// transaction semantics instead of a simulation.
//
// Local evidence only: this is the same SQLite version family D1 is built on,
// but it is not the Cloudflare service. Staging checks are reported separately.
import { DatabaseSync } from "node:sqlite";
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const MIGRATIONS_DIR = join(here, "..", "..", "cloudflare", "staging", "migrations");

export function migrationSql() {
  return readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith(".sql"))
    .sort()
    .map((f) => readFileSync(join(MIGRATIONS_DIR, f), "utf8"))
    .join("\n");
}

class SqliteStatement {
  constructor(db, sql, args = []) {
    this.db = db;
    this.sql = sql;
    this.args = args;
  }

  bind(...args) {
    return new SqliteStatement(this.db, this.sql, args);
  }

  async first(column) {
    this.db.counters.prepared += 1;
    const row = this.db.raw.prepare(this.sql).get(...this.args);
    if (!row) return null;
    if (column) return row[column] ?? null;
    return { ...row };
  }

  async all() {
    this.db.counters.prepared += 1;
    const rows = this.db.raw.prepare(this.sql).all(...this.args).map((r) => ({ ...r }));
    return { results: rows, success: true, meta: { changes: 0 } };
  }

  async run() {
    this.db.counters.prepared += 1;
    const info = this.db.raw.prepare(this.sql).run(...this.args);
    return { success: true, meta: { changes: Number(info.changes), last_row_id: Number(info.lastInsertRowid) } };
  }
}

export class SqliteD1 {
  constructor({ seed = true } = {}) {
    this.raw = new DatabaseSync(":memory:");
    this.raw.exec("PRAGMA foreign_keys = ON;");
    this.counters = { prepared: 0, transactions: 0 };
    if (seed) this.raw.exec(migrationSql());
  }

  prepare(sql) {
    return new SqliteStatement(this, sql);
  }

  async batch(statements) {
    this.counters.transactions += 1;
    this.raw.exec("BEGIN IMMEDIATE");
    try {
      const results = [];
      for (const stmt of statements) results.push(await stmt.run());
      this.raw.exec("COMMIT");
      return results;
    } catch (error) {
      this.raw.exec("ROLLBACK");
      throw error;
    }
  }

  close() {
    this.raw.close();
  }

  /** Test helper: run a statement directly, bypassing the D1 surface. */
  exec(sql, ...args) {
    return this.raw.prepare(sql).run(...args);
  }

  /** Test helper: read rows directly. */
  query(sql, ...args) {
    return this.raw.prepare(sql).all(...args);
  }
}
