// sr-studio-staging Worker (isolated staging only — synthetic data, sandbox mail).
// Shares the deterministic domain core with the Next.js app
// (src/lib/studio/core.ts). Storage: D1 (jobs/outbox) + private R2 (files).
// No filesystem access; no public bucket URLs anywhere.
import {
  applyTransition,
  extractFacts,
  getTemplate,
  isPastRetention,
  isPreviewTokenStale,
  messageToJob,
  ACCEPTED_EXTENSIONS,
  ATTACHMENT_LIMITS,
  PREVIEW_TTL_DAYS,
  type JobAction,
  type StudioJob,
} from "../../../src/lib/studio/core.ts";
import { buildDeliveryEmail, isLocale } from "../../../src/lib/studio/i18n.ts";
import {
  deliverOutboxRow,
  outboxRowFor,
  processOutbox,
  type OutboxRow,
  type OutboxSender,
  type OutboxStore,
} from "../../../src/lib/studio/outbox.ts";

export interface Env {
  DB: D1Database;
  FILES: R2Bucket;
  ASSETS?: Fetcher;
  STUDIO_PREVIEW_SECRET?: string;
  STUDIO_ADMIN_TOKEN?: string;
  STAGING_USER_PASSWORD?: string;
  STAGING_ADMIN_PASSWORD?: string;
  STAGING_SESSION_SECRET?: string;
  STUDIO_MAIL_MODE?: string;
  STUDIO_FROM_EMAIL?: string;
  RESEND_API_KEY?: string;
  STUDIO_ENABLED?: string;
  STUDIO_ENVIRONMENT?: string;
  STUDIO_BUILD_SHA?: string;
  MAIL_INGEST_ENABLED?: string;
  CF_VERSION_METADATA?: { id?: string; tag?: string };
}

type Role = "user" | "admin";

async function sha256(text: string): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(text)));
}
function timingSafeEqualBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}
// Constant-time for arbitrary-length strings: hash both sides first.
async function secretEquals(candidate: string, expected: string): Promise<boolean> {
  const [a, b] = await Promise.all([sha256(candidate), sha256(expected)]);
  return timingSafeEqualBytes(a, b);
}
async function createSession(role: Role, secret: string): Promise<string> {
  const payload = b64urlEncode(enc.encode(JSON.stringify({ role, exp: Date.now() + 8 * 3600 * 1000 })));
  return `${payload}.${b64urlEncode(await hmac(payload, secret))}`;
}
async function verifySession(value: string, secret: string): Promise<{ role: Role } | null> {
  const parts = value.split(".");
  if (parts.length !== 2) return null;
  let actual: Uint8Array;
  try {
    actual = b64urlDecode(parts[1]);
  } catch {
    return null;
  }
  const expected = await hmac(parts[0], secret);
  if (!timingSafeEqualBytes(actual, expected)) return null;
  try {
    const data = JSON.parse(new TextDecoder().decode(b64urlDecode(parts[0]))) as { role?: string; exp?: number };
    if (!data.exp || Date.now() >= data.exp) return null;
    if (data.role !== "user" && data.role !== "admin") return null;
    return { role: data.role };
  } catch {
    return null;
  }
}
function parseCookies(req: Request): Record<string, string> {
  const out: Record<string, string> = {};
  for (const part of (req.headers.get("Cookie") || "").split(";")) {
    const idx = part.indexOf("=");
    if (idx <= 0) continue;
    try {
      out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
    } catch {
      // Malformed percent-encoding is untrusted input, never a 500.
    }
  }
  return out;
}
async function getSession(req: Request, env: Env): Promise<{ role: Role } | null> {
  const secret = env.STAGING_SESSION_SECRET || "";
  if (!secret) return null;
  const raw = parseCookies(req)["sr_staging_session"] || "";
  if (!raw) return null;
  return verifySession(raw, secret);
}
function csrfOk(req: Request): boolean {
  const cookies = parseCookies(req);
  const header = req.headers.get("x-csrf-token") || "";
  return Boolean(cookies["sr_csrf"]) && header.length > 0 && header === cookies["sr_csrf"];
}
async function loginRateLimited(req: Request, env: Env): Promise<boolean> {
  const ip = req.headers.get("cf-connecting-ip") || "unknown";
  const now = Date.now();
  const windowStart = now - 900000;
  try {
    const row = await env.DB.prepare("SELECT COUNT(*) AS c FROM login_attempts WHERE ip = ? AND ts > ?").bind(ip, windowStart).first<{ c: number }>();
    await env.DB.prepare("INSERT INTO login_attempts (ip, ts) VALUES (?, ?)").bind(ip, now).run();
    return (row?.c ?? 0) >= 10;
  } catch {
    // Fail closed: an unavailable attempt store must not remove the limiter.
    return true;
  }
}
function safeNext(next: string | null): string {
  if (next && next.startsWith("/") && !next.startsWith("//") && !next.includes("\\")) return next;
  return "/studio/en";
}
function loginPage(error = false): string {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow,noarchive"><title>Staging sign-in — SourceRating Studio</title><style>body{margin:0;font-family:Arial,sans-serif;background:#0a1c2e;color:#fff;display:grid;place-items:center;min-height:100vh}.card{background:#fff;color:#14202b;padding:34px 30px;border-radius:14px;width:min(380px,90vw)}h1{font-size:22px;margin:0 0 6px}p{color:#53615a;font-size:14px}input{width:100%;box-sizing:border-box;padding:12px;border:1px solid #c9d2da;border-radius:8px;margin:14px 0}button{width:100%;padding:13px;border:0;border-radius:8px;background:#0a1c2e;color:#fff;font-weight:700;cursor:pointer}.err{background:#fdecec;color:#8b1a1a;padding:10px 12px;border-radius:8px;font-size:14px}</style></head><body><form class="card" method="post" action="/auth/login"><h1>SourceRating Studio staging</h1><p>Sign in with the staging password issued to you. This isolated staging environment contains synthetic test data only.</p>${error ? '<p class="err">Invalid password. Please try again.</p>' : ""}<input type="password" name="password" required autocomplete="current-password" aria-label="Password"><input type="hidden" name="next" value=""><button type="submit">Sign in</button></form><script>document.querySelector('input[name=next]').value=new URLSearchParams(location.search).get('next')||''</script></body></html>`;
}

// ---------- token (WebCrypto HMAC, wire-compatible with src/lib/studio/token.ts) ----------
const enc = new TextEncoder();
function b64urlEncode(bytes: Uint8Array): string {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function b64urlDecode(str: string): Uint8Array {
  const b64 = str.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (str.length % 4)) % 4);
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
async function hmac(payload: string, secret: string): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(payload)));
}
async function createToken(jobId: string, secret: string, expiresAtMs: number, revision = 1): Promise<string> {
  const payload = b64urlEncode(enc.encode(`${jobId}.${expiresAtMs}.${revision}`));
  return `${payload}.${b64urlEncode(await hmac(payload, secret))}`;
}
async function verifyToken(token: string, secret: string): Promise<{ jobId: string; expiresAtMs: number; revision?: number } | null> {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  let actual: Uint8Array;
  try {
    actual = b64urlDecode(sig);
  } catch {
    return null;
  }
  const expected = await hmac(payload, secret);
  if (!timingSafeEqualBytes(actual, expected)) return null;
  let decoded: string;
  try {
    decoded = new TextDecoder().decode(b64urlDecode(payload));
  } catch {
    return null;
  }
  const segs = decoded.split(".");
  if (segs.length === 3) {
    const expiresAtMs = Number(segs[1]);
    const revision = Number(segs[2]);
    if (!Number.isFinite(expiresAtMs) || !Number.isFinite(revision) || Date.now() >= expiresAtMs) return null;
    return { jobId: segs[0], expiresAtMs, revision };
  }
  const dot = decoded.lastIndexOf(".");
  if (dot <= 0) return null;
  const expiresAtMs = Number(decoded.slice(dot + 1));
  if (!Number.isFinite(expiresAtMs) || Date.now() >= expiresAtMs) return null;
  return { jobId: decoded.slice(0, dot), expiresAtMs };
}
function tokenStale(job: StudioJob, verified: { revision?: number }): boolean {
  return isPreviewTokenStale(job, verified);
}

// ---------- helpers ----------
const ALLOWED_ORIGIN_PATTERNS = [
  /^https:\/\/sr-studio-preview\.pages\.dev$/,
  /^https:\/\/[0-9a-f]{7,10}\.sr-studio-preview\.pages\.dev$/,
  /^https:\/\/sr-studio-staging\.rivercheng1021\.workers\.dev$/,
  /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/,
];
// Restrictive same-origin policy: the request's own origin is accepted (the
// Worker serves its own UI), plus the explicit preview/local allowlist. Every
// other origin gets no CORS grant at all, including OPTIONS preflight.
function allowedOrigin(req?: Request): string {
  const origin = req?.headers.get("Origin") || "";
  if (!origin || !req) return "";
  try {
    if (new URL(req.url).origin === origin) return origin;
  } catch {
    return "";
  }
  return ALLOWED_ORIGIN_PATTERNS.some((re) => re.test(origin)) ? origin : "";
}
function isEnabled(env: Env): boolean {
  // Fail closed: only an explicit `STUDIO_ENABLED=true` enables the service.
  return (env as unknown as Record<string, string | undefined>).STUDIO_ENABLED === "true";
}
function json(data: unknown, status = 200, req?: Request): Response {
  const headers: Record<string, string> = { "Content-Type": "application/json", "X-Robots-Tag": "noindex, nofollow, noarchive" };
  const origin = allowedOrigin(req);
  if (origin) headers["Access-Control-Allow-Origin"] = origin;
  if (headers["Access-Control-Allow-Origin"]) {
    headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS";
    headers["Access-Control-Allow-Headers"] = "Content-Type, X-Studio-Admin-Key, X-CSRF-Token";
  }
  headers["Vary"] = "Origin";
  return new Response(JSON.stringify(data), { status, headers });
}
async function adminHeaderAuthorized(req: Request, env: Env): Promise<boolean> {
  const expected = env.STUDIO_ADMIN_TOKEN;
  if (!expected) return false;
  const provided = req.headers.get("x-studio-admin-key") || "";
  if (!provided) return false;
  return secretEquals(provided, expected);
}
// Admin access: admin session (cookie, CSRF-checked on POST) OR admin token
// header for scripts/machines. URL keys and body keys are never accepted.
async function requireAdmin(req: Request, env: Env): Promise<boolean> {
  if (await adminHeaderAuthorized(req, env)) return true;
  const session = await getSession(req, env);
  if (session?.role !== "admin") return false;
  if (req.method !== "GET" && !csrfOk(req)) return false;
  return true;
}
function safeName(name: string): string {
  const base = name.replace(/^.*[\\/]/, "").replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120);
  return base.length > 0 ? base : "file";
}
const JOB_ID_RE = /^job-[0-9a-fA-F-]{36}$/;
function isJobId(value: string): boolean {
  return JOB_ID_RE.test(value);
}
const IMAGE_EXTENSIONS = ["png", "jpg", "jpeg", "webp"];
function isImageName(name: string): boolean {
  const ext = name.split(".").pop()?.toLowerCase() || "";
  return IMAGE_EXTENSIONS.includes(ext);
}
function mimeFor(name: string): string {
  const ext = name.split(".").pop()?.toLowerCase() || "";
  return ({ png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", pdf: "application/pdf", txt: "text/plain", csv: "text/csv", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation" } as Record<string, string>)[ext] || "application/octet-stream";
}
const HTML_CSP =
  "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; script-src 'self' 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'";
const DATA_CSP = "default-src 'none'; frame-ancestors 'none'; base-uri 'none'";

// Applied to every response so HTML, JSON and file routes all carry the same
// baseline protections (the preview page has a token in its URL).
function withSecurityHeaders(res: Response, opts: { html?: boolean; noStore?: boolean } = {}): Response {
  const headers = new Headers(res.headers);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "DENY");
  headers.set("Referrer-Policy", "no-referrer");
  headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), interest-cohort=()");
  headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  headers.set("Content-Security-Policy", opts.html ? HTML_CSP : DATA_CSP);
  if (opts.noStore) headers.set("Cache-Control", "private, no-store");
  const body = res.status === 204 || res.status === 304 ? null : res.body;
  return new Response(body, { status: res.status, statusText: res.statusText, headers });
}

// ---------- D1 store (optimistic concurrency via version column) ----------
interface JobRow { id: string; message_id: string; status: string; revision: number; version: number; data_json: string; created_at: string; delete_after: string }
async function getRow(env: Env, id: string): Promise<JobRow | null> {
  return (await env.DB.prepare("SELECT * FROM jobs WHERE id = ?").bind(id).first<JobRow>()) ?? null;
}
async function getJob(env: Env, id: string): Promise<{ job: StudioJob; version: number } | null> {
  const row = await getRow(env, id);
  if (!row) return null;
  return { job: JSON.parse(row.data_json) as StudioJob, version: row.version };
}
async function getJobByMessageId(env: Env, messageId: string): Promise<StudioJob | null> {
  const row = await env.DB.prepare("SELECT data_json FROM jobs WHERE message_id = ?").bind(messageId).first<{ data_json: string }>();
  return row ? (JSON.parse(row.data_json) as StudioJob) : null;
}
async function insertJob(env: Env, job: StudioJob): Promise<boolean> {
  try {
    await env.DB.prepare(
      "INSERT INTO jobs (id, message_id, status, revision, version, data_json, created_at, delete_after) VALUES (?, ?, ?, ?, 0, ?, ?, ?)",
    ).bind(job.id, job.messageId, job.status, job.revision, JSON.stringify(job), job.createdAt, job.deleteAfter).run();
    return true;
  } catch {
    return false; // unique message_id race -> caller treats as duplicate
  }
}
async function commitJob(env: Env, job: StudioJob, expectedVersion: number): Promise<boolean> {
  const res = await env.DB.prepare(
    "UPDATE jobs SET status = ?, revision = ?, version = version + 1, data_json = ? WHERE id = ? AND version = ?",
  ).bind(job.status, job.revision, JSON.stringify(job), job.id, expectedVersion).run();
  return (res.meta.changes ?? 0) > 0;
}
async function saveFiles(env: Env, job: StudioJob, files: { name: string; bytes?: Uint8Array }[]): Promise<void> {
  for (const name of job.acceptedAttachments) {
    const raw = files.find((f) => f.bytes && safeName(f.name) === safeName(name));
    if (!raw?.bytes) continue;
    const safe = safeName(raw.name);
    await env.FILES.put(`${job.id}/${safe}`, raw.bytes, { httpMetadata: { contentType: mimeFor(safe) } });
    await env.DB.prepare("INSERT OR REPLACE INTO files (job_id, name, mime, size, created_at) VALUES (?, ?, ?, ?, ?)").bind(job.id, safe, mimeFor(safe), raw.bytes.length, new Date().toISOString()).run();
  }
}
async function deleteJobEverywhere(env: Env, id: string): Promise<void> {
  const listed = await env.FILES.list({ prefix: `${id}/` });
  for (const obj of listed.objects) await env.FILES.delete(obj.key);
  await env.DB.batch([
    env.DB.prepare("DELETE FROM files WHERE job_id = ?").bind(id),
    env.DB.prepare("DELETE FROM outbox WHERE job_id = ?").bind(id),
    env.DB.prepare("DELETE FROM jobs WHERE id = ?").bind(id),
  ]);
}

interface OutboxRowDb { id: string; job_id: string; revision: number; status: string; attempts: number; updated_at: string }
function d1OutboxStore(env: Env): OutboxStore {
  return {
    async listDue(nowIso, limit, maxAttempts) {
      // Retryable rows only. `sending` rows older than 10 minutes are recovered
      // (a crashed isolate must not strand a delivery forever). Exhausted and
      // superseded rows are terminal and never occupy this bounded scan.
      const staleBefore = new Date(new Date(nowIso).getTime() - 10 * 60_000).toISOString();
      const rows = await env.DB.prepare(
        "SELECT id, job_id, revision, status, attempts, updated_at FROM outbox " +
          "WHERE ((status IN ('queued','failed') AND attempts < ? AND (next_attempt_at IS NULL OR next_attempt_at <= ?)) " +
          "OR (status = 'sending' AND updated_at < ?)) " +
          "ORDER BY updated_at ASC LIMIT ?",
      ).bind(maxAttempts, nowIso, staleBefore, limit).all<OutboxRowDb>();
      return rows.results.map((r) => ({ id: r.id, jobId: r.job_id, revision: r.revision, status: r.status, attempts: r.attempts, updatedAt: r.updated_at }));
    },
    async loadJob(jobId) {
      const loaded = await getJob(env, jobId);
      return loaded ? { job: loaded.job, version: loaded.version } : null;
    },
    async claim(row, nowIso) {
      const res = await env.DB.prepare(
        "UPDATE outbox SET status = 'sending', updated_at = ? WHERE id = ? AND status = ? AND attempts = ?",
      ).bind(nowIso, row.id, row.status, row.attempts).run();
      return (res.meta.changes ?? 0) > 0;
    },
    async finish(rowId, status, attempts, updatedAt, nextAttemptAt, error) {
      await env.DB.prepare(
        "UPDATE outbox SET status = ?, attempts = ?, updated_at = ?, next_attempt_at = ?, last_error = ? WHERE id = ?",
      ).bind(status, attempts, updatedAt, nextAttemptAt, error ?? null, rowId).run();
    },
    async saveJob(record, outbox, nextAttemptAt) {
      const job = record.job;
      const version = record.version;
      // One transaction: the job row is updated only if its version still
      // matches, and the outbox row is written only if that same update landed
      // (the EXISTS guard checks the post-update version).
      const results = await env.DB.batch([
        env.DB.prepare(
          "UPDATE jobs SET status = ?, revision = ?, version = version + 1, data_json = ? WHERE id = ? AND version = ?",
        ).bind(job.status, job.revision, JSON.stringify(job), job.id, version),
        env.DB.prepare(
          "INSERT INTO outbox (id, job_id, revision, to_addr, status, attempts, created_at, updated_at, next_attempt_at) " +
            "SELECT ?, ?, ?, ?, ?, ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM jobs WHERE id = ? AND version = ?) " +
            "ON CONFLICT(id) DO UPDATE SET status = excluded.status, attempts = excluded.attempts, updated_at = excluded.updated_at, next_attempt_at = excluded.next_attempt_at",
        ).bind(outbox.id, job.id, job.revision, outbox.to, outbox.status, outbox.attempts, outbox.createdAt, outbox.updatedAt, nextAttemptAt, job.id, version + 1),
      ]);
      return (results[0]?.meta.changes ?? 0) > 0;
    },
  };
}

// ---------- mail (sandbox default; resend only when configured) ----------
function mailSender(env: Env): OutboxSender {
  return async (entry, idempotencyKey) => {
    if (env.STUDIO_MAIL_MODE !== "resend" || !env.RESEND_API_KEY || !env.STUDIO_FROM_EMAIL) {
      // sandbox: captured locally in D1/outbox table, never sent externally
      return { ok: true, status: "captured" };
    }
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey,
        },
        body: JSON.stringify({ from: env.STUDIO_FROM_EMAIL, to: [entry.to], subject: entry.subject, text: entry.body }),
      });
      return res.ok ? { ok: true, status: "sent" } : { ok: false, error: `Resend responded ${res.status}.` };
    } catch (e) {
      return { ok: false, error: e instanceof Error ? e.message : "send failed" };
    }
  };
}

// ---------- shared intake core (form + email ingest) ----------
interface IngestFile { name: string; bytes?: Uint8Array; sizeBytes?: number; headHex?: string }
function headHexOf(bytes?: Uint8Array): string {
  if (!bytes) return "";
  return [...bytes.slice(0, 160)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function ingest(env: Env, input: {
  messageId: string;
  from: string;
  subject: string;
  bodyText: string;
  files: IngestFile[];
  templateSlug?: string;
  source: "form" | "email";
  consent: boolean;
}): Promise<{ status: number; body: Record<string, unknown> }> {
  const existing = await getJobByMessageId(env, input.messageId);
  if (existing) return { status: 200, body: { ok: true, duplicate: true, jobId: existing.id, status: existing.status } };
  const tpl = getTemplate(input.templateSlug || "") || getTemplate("engineering-testing")!;
  const attachments = input.files.map((f) => ({
    name: f.name.slice(0, 200),
    sizeBytes: f.sizeBytes ?? f.bytes?.length ?? 0,
    headHex: f.headHex ?? headHexOf(f.bytes),
  }));
  const job = messageToJob(
    { messageId: input.messageId, from: input.from, subject: input.subject, bodyText: input.bodyText, attachments },
    tpl,
    { nowIso: new Date().toISOString(), source: input.source, consent: input.consent },
  );
  const inserted = await insertJob(env, job);
  if (!inserted) {
    const again = await getJobByMessageId(env, input.messageId);
    if (again) return { status: 200, body: { ok: true, duplicate: true, jobId: again.id, status: again.status } };
    return { status: 409, body: { error: "Conflicting submission; please retry." } };
  }
  await saveFiles(env, job, input.files);
  return { status: 200, body: { ok: true, jobId: job.id, status: job.status, templateSlug: job.templateSlug, quarantinedFiles: job.quarantinedAttachments.map((q) => q.name) } };
}

// In-isolate best-effort rate limit (edge limits also apply; documented).
// The map is pruned and hard-capped so it cannot grow without bound.
const RATE_MAP_LIMIT = 5000;
function pruneRateMap(map: Map<string, { count: number; resetAt: number }>, now: number): void {
  for (const [key, value] of map) if (value.resetAt <= now) map.delete(key);
  if (map.size > RATE_MAP_LIMIT) {
    const target = map.size - RATE_MAP_LIMIT;
    let removed = 0;
    for (const key of map.keys()) {
      map.delete(key);
      if (++removed >= target) break;
    }
  }
}
const intakeHits = new Map<string, { count: number; resetAt: number }>();
function intakeRateLimited(req: Request): boolean {
  const ip = req.headers.get("cf-connecting-ip") || "unknown";
  const now = Date.now();
  pruneRateMap(intakeHits, now);
  const e = intakeHits.get(ip);
  if (!e || e.resetAt <= now) { intakeHits.set(ip, { count: 1, resetAt: now + 600000 }); return false; }
  e.count += 1;
  return e.count > 6;
}
const previewHits = new Map<string, { count: number; resetAt: number }>();
function previewRateLimited(req: Request): boolean {
  const ip = req.headers.get("cf-connecting-ip") || "unknown";
  const now = Date.now();
  pruneRateMap(previewHits, now);
  const e = previewHits.get(ip);
  if (!e || e.resetAt <= now) { previewHits.set(ip, { count: 1, resetAt: now + 60000 }); return false; }
  e.count += 1;
  return e.count > 120;
}

const cleanField = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function handleIntake(req: Request, env: Env): Promise<Response> {
  if (!isEnabled(env)) return json({ error: "Studio intake is temporarily paused." }, 503, req);
  if (intakeRateLimited(req)) return json({ error: "Too many requests." }, 429, req);
  const declaredHeader = req.headers.get("content-length");
  if (declaredHeader === null) {
    // Chunked/undeclared bodies would be buffered before we could enforce the
    // cumulative cap. Fail closed instead of risking unbounded RAM.
    return json({ error: "Content-Length is required for submissions (max 25 MB)." }, 411, req);
  }
  const declaredLen = Number(declaredHeader);
  if (!Number.isFinite(declaredLen) || declaredLen < 0) return json({ error: "Invalid submission." }, 400, req);
  if (declaredLen > 26 * 1024 * 1024) return json({ error: "The submission is too large (max 25 MB)." }, 413, req);
  const ct = req.headers.get("content-type") || "";
  if (ct.includes("multipart/form-data")) {
    const form = await req.formData().catch(() => null);
    if (!form) return json({ error: "Invalid submission." }, 400, req);
    const fields: Record<string, string> = {};
    const files: IngestFile[] = [];
    let totalBytes = 0;
    for (const [key, value] of form.entries()) {
      if (key === "files" && value instanceof File && value.size > 0) {
        totalBytes += value.size;
        if (totalBytes > ATTACHMENT_LIMITS.maxTotalBytes) return json({ error: "The submission is too large (max 25 MB)." }, 413, req);
        if (value.size > ATTACHMENT_LIMITS.maxEachBytes) {
          // Do not read oversized bytes; validation will quarantine the entry.
          files.push({ name: value.name.slice(0, 200), sizeBytes: value.size });
        } else {
          files.push({ name: value.name.slice(0, 200), bytes: new Uint8Array(await value.arrayBuffer()) });
        }
      } else if (typeof value === "string") fields[key] = value;
    }
    if ((fields.fax_number || "").trim()) return json({ error: "Invalid submission." }, 400, req);
    const company = cleanField(fields.company, 160);
    const email = cleanField(fields.email, 160);
    const phone = cleanField(fields.phone, 60);
    const products = cleanField(fields.products, 2000);
    const services = cleanField(fields.services, 2000);
    const about = cleanField(fields.about, 3000);
    if (fields.consent !== "true") return json({ error: "Please confirm consent so we may prepare your preview." }, 400, req);
    if (!company || !EMAIL_RE.test(email) || !products) return json({ error: "Company name, a valid work email and at least one product are required." }, 400, req);
    const uid = cleanField(fields.submission_id, 80).replace(/[^a-zA-Z0-9-]/g, "");
    const bodyText = [
      `Company: ${company}`, `Email: ${email}`,
      phone ? `Phone: ${phone}` : "",
      `Language: ${cleanField(fields.language, 10) || "en"}`,
      "Products:", ...products.split(/\r?\n/).map((x) => `- ${x.trim()}`).filter((x) => x !== "-"),
      services ? "Services:" : "",
      ...(services || "").split(/\r?\n/).map((x) => `- ${x.trim()}`).filter((x) => x !== "-"),
      about ? `About: ${about}` : "",
    ].filter(Boolean).join("\n");
    const r = await ingest(env, {
      messageId: uid ? `form-${uid}` : `form-${crypto.randomUUID()}`,
      from: email, subject: `Studio request: ${company}`, bodyText,
      files, templateSlug: cleanField(fields.template, 80), source: "form", consent: true,
    });
    return json(r.body, r.status, req);
  }
  return json({ error: "Expected multipart form submission." }, 400, req);
}

async function handleAdminAction(req: Request, env: Env): Promise<Response> {
  if (!isEnabled(env)) return json({ error: "Studio operations are temporarily paused." }, 503, req);
  if (!env.STUDIO_ADMIN_TOKEN) return json({ error: "Admin not configured." }, 503, req);
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body.jobId !== "string" || typeof body.action !== "string") return json({ error: "jobId and action are required." }, 400, req);
  if (!isJobId(body.jobId)) return json({ error: "Invalid jobId." }, 400, req);
  if (!(await requireAdmin(req, env))) return json({ error: "Unauthorized." }, 401, req);
  const loaded = await getJob(env, body.jobId);
  if (!loaded) return json({ error: "Job not found." }, 404, req);

  const validAdmin: JobAction[] = ["approve", "reject", "regenerate", "deliver", "retry-email", "revoke-preview"];
  if (!validAdmin.includes(body.action as JobAction)) return json({ error: "Unknown admin action." }, 400, req);

  const secret = env.STUDIO_PREVIEW_SECRET || "";
  const nowIso = new Date().toISOString();
  const targetRevision = body.action === "regenerate" ? loaded.job.revision + 1 : loaded.job.revision;
  // A regeneration starts a fresh 14-day preview window; embed that expiry in
  // the new link, not the previous revision's expiry.
  const targetExpiresAt = body.action === "regenerate"
    ? new Date(Date.parse(nowIso) + PREVIEW_TTL_DAYS * 86_400_000).toISOString()
    : loaded.job.previewExpiresAt;
  const link = secret ? `${new URL(req.url).origin}/studio/preview/${await createToken(loaded.job.id, secret, new Date(targetExpiresAt).getTime(), targetRevision)}` : "";
  const mailMode = env.STUDIO_MAIL_MODE === "resend" ? "resend" as const : env.STUDIO_MAIL_MODE === "none" ? "none" as const : "sandbox" as const;
  const langCode = isLocale(loaded.job.facts.language) ? loaded.job.facts.language : "en";
  const email = buildDeliveryEmail(langCode, loaded.job.renderModel.companyName, targetRevision, link, loaded.job.previewExpiresAt);
  const result = applyTransition(loaded.job, body.action as JobAction, {
    nowIso, actor: "admin",
    note: typeof body.note === "string" ? body.note.slice(0, 500) : undefined,
    previewLink: link, mailMode, subject: email.subject, body: email.body,
  });
  if (result.error) return json({ error: result.error }, 409, req);

  const store = d1OutboxStore(env);
  if (!result.outbox) {
    const saved = await commitJob(env, result.job, loaded.version);
    if (!saved) return json({ error: "Conflict: job changed concurrently; retry." }, 409, req);
    return json({ ok: true, applied: result.applied, status: result.job.status, revision: result.job.revision, outbox: result.job.outbox ?? null }, 200, req);
  }

  // Persist the transition (and its queued outbox row) atomically BEFORE any
  // mail is sent. A send failure can then be retried without losing state.
  const persisted = await store.saveJob({ job: result.job, version: loaded.version }, result.outbox, result.outbox.nextAttemptAt ?? null);
  if (!persisted) return json({ error: "Conflict: job changed concurrently; retry." }, 409, req);

  let entry = result.outbox;
  if (result.applied && (body.action === "deliver" || body.action === "retry-email")) {
    const row = outboxRowFor(result.job);
    if (row) {
      const delivered = await deliverOutboxRow({ store, sender: mailSender(env), row, nowIso });
      entry = delivered.entry ?? entry;
    }
  }
  return json({ ok: true, applied: result.applied, status: result.job.status, revision: result.job.revision, outbox: entry }, 200, req);
}

async function handlePreviewAction(req: Request, env: Env): Promise<Response> {
  if (previewRateLimited(req)) return json({ error: "Too many requests." }, 429, req);
  const secret = env.STUDIO_PREVIEW_SECRET || "";
  if (!secret) return json({ error: "Preview links are not configured." }, 503, req);
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body.token !== "string") return json({ error: "token is required." }, 400, req);
  const verified = await verifyToken(body.token, secret);
  if (!verified) return json({ error: "This preview link is invalid or has expired." }, 401, req);
  const loaded = await getJob(env, verified.jobId);
  if (!loaded) return json({ error: "Preview not found." }, 404, req);
  if (tokenStale(loaded.job, verified)) return json({ error: "This preview link has been superseded or revoked." }, 401, req);
  const action = body.action === "approve" ? "customer-approve" : body.action === "request-revision" ? "customer-revision" : null;
  if (!action) return json({ error: "Unknown action." }, 400, req);
  const result = applyTransition(loaded.job, action, { nowIso: new Date().toISOString(), actor: "customer", note: typeof body.note === "string" ? body.note.slice(0, 1000) : undefined });
  if (result.error) return json({ error: result.error }, 409, req);
  const saved = await commitJob(env, result.job, loaded.version);
  if (!saved) return json({ error: "Conflict: preview changed; reload and retry." }, 409, req);
  return json({ ok: true, applied: result.applied, status: result.job.status, revision: result.job.revision }, 200, req);
}

async function handleRequest(req: Request, env: Env): Promise<Response> {
  const url = new URL(req.url);

  if (req.method === "OPTIONS") {
    const origin = allowedOrigin(req);
    const headers: Record<string, string> = {
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, X-Studio-Admin-Key, X-CSRF-Token",
      "Access-Control-Max-Age": "600",
      Vary: "Origin",
    };
    if (origin) headers["Access-Control-Allow-Origin"] = origin;
    return new Response(null, { status: 204, headers });
  }

  if (url.pathname === "/api/studio/version" && req.method === "GET") {
    return json({
      service: "sr-studio-staging",
      environment: env.STUDIO_ENVIRONMENT || "unknown",
      enabled: isEnabled(env),
      buildSha: env.STUDIO_BUILD_SHA || "unknown",
      workerVersion: env.CF_VERSION_METADATA?.id ?? null,
      workerTag: env.CF_VERSION_METADATA?.tag ?? null,
      mailIngest: env.MAIL_INGEST_ENABLED === "true",
      mailMode: env.STUDIO_MAIL_MODE || "sandbox",
    }, 200, req);
  }

  // The deployed asset bundle contains the Studio surface only (the marketing
  // pages are served by the main site), so send the root there instead of
  // returning a bare 404.
  if ((url.pathname === "/" || url.pathname === "") && (req.method === "GET" || req.method === "HEAD")) {
    return Response.redirect(new URL("/studio", url).toString(), 302);
  }

  // --- Staging session auth (fail closed) ---
  const session = await getSession(req, env);
  const isLogin = url.pathname === "/auth/login";
  const isLogout = url.pathname === "/auth/logout";
  const isApi = url.pathname.startsWith("/api/");
  const isCustomerRoute =
    url.pathname === "/api/studio/preview-data" ||
    url.pathname === "/api/studio/preview-file" ||
    url.pathname === "/api/studio/preview-action" ||
    /^\/studio\/preview\/[^/]+\/?$/.test(url.pathname);
  const isPublicAsset = url.pathname.startsWith("/_next/") || url.pathname === "/favicon.ico";
  if (isLogin && req.method === "GET") {
    if (session) return Response.redirect(new URL(safeNext(url.searchParams.get("next")), url.origin), 302);
    return new Response(loginPage(url.searchParams.get("error") === "1"), { headers: { "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex, nofollow, noarchive", "Cache-Control": "no-store" } });
  }
  if (isLogin && req.method === "POST") {
    if (await loginRateLimited(req, env)) return new Response(loginPage(true), { status: 429, headers: { "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex, nofollow, noarchive" } });
    const form = await req.formData().catch(() => null);
    const password = form ? String(form.get("password") || "") : "";
    const next = safeNext(form ? String(form.get("next") || "") : null);
    const sessionSecret = env.STAGING_SESSION_SECRET || "";
    let role: Role | null = null;
    if (sessionSecret && env.STAGING_ADMIN_PASSWORD && (await secretEquals(password, env.STAGING_ADMIN_PASSWORD))) role = "admin";
    else if (sessionSecret && env.STAGING_USER_PASSWORD && (await secretEquals(password, env.STAGING_USER_PASSWORD))) role = "user";
    if (!role) return Response.redirect(new URL("/auth/login?error=1", url.origin), 302);
    const cookie = await createSession(role, sessionSecret);
    const csrf = b64urlEncode(crypto.getRandomValues(new Uint8Array(18)));
    const headers = new Headers({ Location: new URL(next, url.origin).toString(), "X-Robots-Tag": "noindex, nofollow, noarchive" });
    headers.append("Set-Cookie", `sr_staging_session=${cookie}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=28800`);
    headers.append("Set-Cookie", `sr_csrf=${csrf}; Path=/; Secure; SameSite=Lax; Max-Age=28800`);
    return new Response(null, { status: 302, headers });
  }
  if (isLogout && req.method === "POST") {
    if (!session || !csrfOk(req)) return json({ error: "CSRF validation failed." }, 403, req);
    const headers = new Headers({ Location: new URL("/auth/login", url.origin).toString() });
    headers.append("Set-Cookie", "sr_staging_session=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0");
    headers.append("Set-Cookie", "sr_csrf=; Path=/; Secure; SameSite=Lax; Max-Age=0");
    return new Response(null, { status: 302, headers });
  }
  // API routes enforce their own authentication; only documents and static
  // UI require a session here (customer preview and assets are exempt).
  if (!session && !isCustomerRoute && !isPublicAsset && !isApi) {
    const next = encodeURIComponent(url.pathname + url.search);
    return Response.redirect(new URL(`/auth/login?next=${next}`, url.origin), 302);
  }

  if (url.pathname === "/api/studio/intake" && req.method === "POST") return handleIntake(req, env);

  if (url.pathname === "/api/studio/admin/jobs" && req.method === "GET") {
    if (!isEnabled(env)) return json({ error: "Studio operations are temporarily paused." }, 503, req);
    if (!env.STUDIO_ADMIN_TOKEN) return json({ error: "Admin not configured." }, 503, req);
    if (!(await requireAdmin(req, env))) return json({ error: "Unauthorized." }, 401, req);
    const rows = await env.DB.prepare("SELECT data_json FROM jobs ORDER BY created_at DESC LIMIT 100").all<{ data_json: string }>();
    const jobs = rows.results.map((r) => JSON.parse(r.data_json));
    return json({ jobs }, 200, req);
  }
  if (url.pathname === "/api/studio/admin/action" && req.method === "POST") return handleAdminAction(req, env);

  if (url.pathname === "/api/studio/admin-file" && req.method === "GET") {
    if (!isEnabled(env)) return json({ error: "Studio operations are temporarily paused." }, 503, req);
    if (!env.STUDIO_ADMIN_TOKEN) return json({ error: "Admin not configured." }, 503, req);
    if (!(await requireAdmin(req, env))) return json({ error: "Unauthorized." }, 401, req);
    const jobId = url.searchParams.get("jobId") || "";
    if (!isJobId(jobId)) return json({ error: "Invalid jobId." }, 400, req);
    const name = safeName(url.searchParams.get("name") || "");
    const obj = await env.FILES.get(`${jobId}/${name}`);
    if (!obj) return json({ error: "File not found." }, 404, req);
    return new Response(obj.body, { headers: { "Content-Type": "application/octet-stream", "Content-Disposition": `attachment; filename="${name}"`, "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; sandbox", "Referrer-Policy": "no-referrer", "Cache-Control": "private, no-store" } });
  }

  if (url.pathname === "/api/studio/ingest/email" && req.method === "POST") {
    if (env.MAIL_INGEST_ENABLED !== "true") return json({ error: "Mailbox ingestion is disabled for this form-only deployment." }, 503, req);
    if (!(await requireAdmin(req, env))) return json({ error: "Unauthorized." }, 401, req);
    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body || typeof body.messageId !== "string" || typeof body.from !== "string") return json({ error: "messageId and from are required." }, 400, req);
    const files = (Array.isArray(body.attachments) ? body.attachments : []).map((a) => {
      const rec = a as { name?: string; contentBase64?: string };
      const bytes = rec.contentBase64 ? new Uint8Array(Uint8Array.from(atob(rec.contentBase64), (c) => c.charCodeAt(0))) : undefined;
      return { name: String(rec.name || "file"), bytes };
    });
    const r = await ingest(env, {
      messageId: body.messageId, from: body.from, subject: String(body.subject || ""),
      bodyText: String(body.bodyText || ""), files,
      templateSlug: typeof body.templateSlug === "string" ? body.templateSlug : undefined,
      source: "email", consent: true,
    });
    return json(r.body, r.status, req);
  }

  if (url.pathname === "/api/studio/preview-data" && req.method === "GET") {
    if (previewRateLimited(req)) return json({ error: "Too many requests." }, 429, req);
    const secret = env.STUDIO_PREVIEW_SECRET || "";
    if (!secret) return json({ error: "Not configured." }, 503, req);
    const verified = await verifyToken(url.searchParams.get("token") || "", secret);
    if (!verified) return json({ error: "Invalid or expired preview link." }, 401, req);
    const loaded = await getJob(env, verified.jobId);
    if (!loaded) return json({ error: "Preview not found." }, 404, req);
    if (tokenStale(loaded.job, verified)) return json({ error: "This preview link has been superseded or revoked." }, 401, req);
    const { audit: _a, outbox: _o, messageId: _m, submitterEmail: _e, ...pub } = loaded.job;
    return json({ job: pub, template: null }, 200, req);
  }
  if (url.pathname === "/api/studio/preview-action" && req.method === "POST") return handlePreviewAction(req, env);
  if (url.pathname === "/api/studio/preview-file" && req.method === "GET") {
    if (previewRateLimited(req)) return json({ error: "Too many requests." }, 429, req);
    const secret = env.STUDIO_PREVIEW_SECRET || "";
    if (!secret) return json({ error: "Not configured." }, 503, req);
    const verified = await verifyToken(url.searchParams.get("token") || "", secret);
    if (!verified) return json({ error: "Invalid or expired preview link." }, 401, req);
    const loadedForFile = await getJob(env, verified.jobId);
    if (!loadedForFile || tokenStale(loadedForFile.job, verified)) return json({ error: "This preview link has been superseded or revoked." }, 401, req);
    const name = safeName(url.searchParams.get("name") || "");
    if (!isImageName(name)) return json({ error: "Only image previews are served on this route." }, 415, req);
    const obj = await env.FILES.get(`${verified.jobId}/${name}`);
    if (!obj) return json({ error: "File not found for this preview." }, 404, req);
    return new Response(obj.body, { headers: { "Content-Type": mimeFor(name), "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; sandbox", "Referrer-Policy": "no-referrer", "Cache-Control": "private, no-store" } });
  }

  // Static UI (statically exported app) served from Workers Assets.
  // Documents: fetch asset internally with synthetic headers (browser
  // Sec-Fetch headers make Assets clean-URL-redirect in a loop for some
  // routes like /studio/admin; synthetic fetches serve content directly).
  if (env.ASSETS && !url.pathname.startsWith("/api/")) {
    const isDocument = (req.headers.get("Sec-Fetch-Dest") || "") === "document" || (req.headers.get("Accept") || "").includes("text/html");
    const fetchAsset = async (path: string) => env.ASSETS!.fetch(new Request(new URL(path, url.origin).toString(), { headers: { "x-assets-internal": "1" } }));
    const serveBuffer = (buf: ArrayBuffer, contentType: string, noStore = false) =>
      new Response(buf, { status: 200, headers: { "Content-Type": contentType, "X-Robots-Tag": "noindex, nofollow, noarchive", ...(noStore ? { "Cache-Control": "private, no-store" } : {}) } });
    if (/^\/studio\/preview\/[^/]+\/?$/.test(url.pathname) || url.pathname === "/studio/preview" || url.pathname === "/studio/preview/") {
      const res = await fetchAsset("/studio/preview/preview.html");
      if (res.status === 200) return serveBuffer(await res.arrayBuffer(), "text/html; charset=utf-8", true);
    } else if (isDocument) {
      const clean = url.pathname.replace(/^\/+/, "").replace(/\/+$/, "");
      const candidates = clean === "" ? ["/index.html"] : [`/${clean}.html`, `/${clean}/index.html`, url.pathname];
      for (const candidate of candidates) {
        const res = await fetchAsset(candidate);
        if (res.status === 200) return serveBuffer(await res.arrayBuffer(), res.headers.get("Content-Type") || "text/html; charset=utf-8", true);
      }
    }
    const assetRes = await env.ASSETS.fetch(req);
    if (assetRes.status !== 404) {
      const headers = new Headers(assetRes.headers);
      headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
      return new Response(assetRes.body, { status: assetRes.status, headers });
    }
  }
  return json({ error: "Not found.", service: "sr-studio-staging", routes: ["/api/studio/version", "/api/studio/intake", "/api/studio/admin/jobs", "/api/studio/admin/action", "/api/studio/preview-data", "/api/studio/preview-action", "/api/studio/preview-file", "/api/studio/admin-file", "/api/studio/ingest/email"] }, 404, req);
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const res = await handleRequest(req, env);
    const url = new URL(req.url);
    const contentType = res.headers.get("Content-Type") || "";
    const isHtml = contentType.includes("text/html");
    const noStore = isHtml || url.pathname.startsWith("/api/") || /^\/studio\/preview\//.test(url.pathname);
    return withSecurityHeaders(res, { html: isHtml, noStore });
  },

  async scheduled(_event: ScheduledEvent, env: Env, ctx: ExecutionContext): Promise<void> {
    const nowIso = new Date().toISOString();
    // Retention cleanup (bounded batch)
    const expired = await env.DB.prepare("SELECT id FROM jobs WHERE delete_after < ? LIMIT 50").bind(nowIso).all<{ id: string }>();
    for (const row of expired.results) {
      await deleteJobEverywhere(env, row.id);
    }
    // Prune the login rate-limit ledger so it cannot grow forever.
    await env.DB.prepare("DELETE FROM login_attempts WHERE ts < ?").bind(Date.now() - 86_400_000).run().catch(() => undefined);
    // Durable bounded outbox scan: current revision only, exhausted rows
    // excluded by the query, at most 20 rows per run.
    await processOutbox({ store: d1OutboxStore(env), sender: mailSender(env), nowIso, limit: 20 });
    ctx.waitUntil(Promise.resolve());
  },

  // Future dedicated-mailbox path (requires owner-approved Email Routing on a
  // zone; NOT enabled by this deployment). Parses minimally and feeds the
  // same validated ingest path; never executes content.
  async email(event: ForwardableEmailMessage, env: Env, _ctx: ExecutionContext): Promise<void> {
    // Inbound mailbox ingestion is DISABLED for the initial form-only
    // service. Enable only after a dedicated mailbox is provisioned and
    // Email Routing is approved (MAIL_INGEST_ENABLED=true).
    if (env.MAIL_INGEST_ENABLED !== "true") return;
    try {
      const raw = await new Response(event.raw).text();
      const header = (name: string) => {
        const m = raw.match(new RegExp(`^${name}:\\s*(.+)$`, "im"));
        return m ? m[1].trim() : "";
      };
      const messageId = header("Message-ID").replace(/[<>]/g, "");
      const from = header("From");
      const subject = header("Subject");
      const bodyText = raw.split(/\r?\n\r?\n/).slice(1).join("\n\n").slice(0, 60000);
      if (!messageId || !from) return;
      await ingest(env, { messageId, from, subject, bodyText, files: [], source: "email", consent: true });
    } catch { /* never throw from mail handler */ }
  },
};

export { ACCEPTED_EXTENSIONS, ATTACHMENT_LIMITS, extractFacts, isPastRetention };
