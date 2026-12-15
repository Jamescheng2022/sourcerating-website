// Round-12 regression tests: staging Worker behaviour against in-memory D1/R2.
//
// Covers the reviewer-reported defects that only exist at the Worker boundary:
// durable bounded outbox processing (retry cap, revision isolation, concurrent
// cron runs, optimistic-lock conflicts), restrictive CORS including OPTIONS,
// server-side admin authentication (no URL/body keys, constant-time compare,
// CSRF, malformed cookies), response security headers, upload limits and the
// image-only customer file route.
//
// These tests use synthetic fixtures only. No network call leaves the process:
// the Resend endpoint is stubbed and asserted on.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import worker from "../../cloudflare/staging/src/index.ts";
import { applyTransition, getTemplate, messageToJob } from "../../src/lib/studio/core.ts";
import { createPreviewToken } from "../../src/lib/studio/token.ts";
import { FakeD1, FakeR2 } from "./fake-cloudflare.mjs";

const ORIGIN = "https://sr-studio-staging.rivercheng1021.workers.dev";
const SECRET = "test-preview-secret";
const ADMIN_TOKEN = "test-admin-token";
const NOW = "2026-12-16T00:00:00.000Z";
const tpl = getTemplate("trading");

function makeEnv(overrides = {}) {
  return {
    DB: new FakeD1(),
    FILES: new FakeR2(),
    STUDIO_PREVIEW_SECRET: SECRET,
    STUDIO_ADMIN_TOKEN: ADMIN_TOKEN,
    STAGING_SESSION_SECRET: "test-session-secret",
    STAGING_ADMIN_PASSWORD: "test-admin-password",
    STUDIO_ENABLED: "true",
    STUDIO_ENVIRONMENT: "staging",
    STUDIO_MAIL_MODE: "sandbox",
    STUDIO_FROM_EMAIL: "studio@staging.example",
    RESEND_API_KEY: "test-resend-key",
    MAIL_INGEST_ENABLED: "false",
    ...overrides,
  };
}

function call(env, path, init = {}) {
  return worker.fetch(new Request(`${ORIGIN}${path}`, init), env);
}

function newJob(messageId) {
  return messageToJob(
    {
      messageId,
      from: "buyer@example.test",
      subject: "Studio request",
      bodyText: "Company: Acme Trading\nEmail: buyer@example.test\nProducts:\n- Steel coils\nPhone: +66 2 555 0100",
      attachments: [],
    },
    tpl,
    { nowIso: NOW },
  );
}

function seedJob(env, job, { version = 0 } = {}) {
  env.DB.jobs.set(job.id, {
    id: job.id,
    message_id: job.messageId,
    status: job.status,
    revision: job.revision,
    version,
    data_json: JSON.stringify(job),
    created_at: job.createdAt,
    delete_after: job.deleteAfter,
  });
  if (job.outbox) {
    env.DB.outbox.set(job.outbox.id, {
      id: job.outbox.id,
      job_id: job.id,
      revision: job.revision,
      to_addr: job.outbox.to,
      status: job.outbox.status,
      attempts: job.outbox.attempts,
      created_at: job.outbox.createdAt,
      updated_at: job.outbox.updatedAt,
    });
  }
}

function seedOutboxRow(env, job, row) {
  env.DB.outbox.set(row.id, {
    id: row.id,
    job_id: job.id,
    revision: row.revision ?? job.revision,
    to_addr: job.submitterEmail,
    status: row.status ?? "failed",
    attempts: row.attempts ?? 0,
    created_at: row.createdAt ?? NOW,
    updated_at: row.updatedAt ?? NOW,
    next_attempt_at: row.nextAttemptAt ?? null,
    last_error: null,
  });
}

/** Delivered job with a resend-mode (queued) outbox entry, ready to send. */
function deliveredJob(messageId) {
  const job = newJob(messageId);
  const approved = applyTransition(job, "approve", { nowIso: NOW, actor: "admin" }).job;
  const delivered = applyTransition(approved, "deliver", {
    nowIso: NOW,
    actor: "admin",
    previewLink: "https://staging.example/studio/preview/token",
    mailMode: "resend",
  }).job;
  assert.equal(delivered.outbox.status, "queued");
  return delivered;
}

function stubResend({ status = 200, delayMs = 0, onSend } = {}) {
  const calls = [];
  const original = globalThis.fetch;
  globalThis.fetch = async (input, init = {}) => {
    const headers = new Headers(init.headers || {});
    const record = { url: String(input), key: headers.get("Idempotency-Key"), to: init.body ? JSON.parse(String(init.body)).to[0] : null };
    calls.push(record);
    if (delayMs) await new Promise((r) => setTimeout(r, delayMs));
    if (onSend) await onSend(record);
    return new Response("{}", { status });
  };
  return { calls, restore: () => { globalThis.fetch = original; } };
}

async function runCron(env) {
  await worker.scheduled({ scheduledTime: Date.parse(NOW), cron: "*/15 * * * *" }, env, { waitUntil() {} });
}

function jobRecord(env, id) {
  return JSON.parse(env.DB.jobs.get(id).data_json);
}

function forgeSession(role = "admin") {
  const payload = Buffer.from(JSON.stringify({ role, exp: Date.now() + 3600_000 }), "utf8").toString("base64url");
  const sig = createHmac("sha256", "test-session-secret").update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

// ---------------------------------------------------------------- Finding 1
test("outbox: bounded scan sends at most 20 rows per cron run", async () => {
  const env = makeEnv({ STUDIO_MAIL_MODE: "resend" });
  for (let i = 0; i < 25; i++) seedJob(env, deliveredJob(`bound-${i}@test`));
  const resend = stubResend();
  try {
    await runCron(env);
  } finally {
    resend.restore();
  }
  assert.equal(resend.calls.length, 20);
  const remaining = [...env.DB.outbox.values()].filter((r) => r.status === "queued").length;
  assert.equal(remaining, 5);
  const keys = new Set(resend.calls.map((c) => c.key));
  assert.equal(keys.size, 20, "each delivery carries its own idempotency key");
  for (const call of resend.calls) assert.match(call.key, /^job-[0-9a-f-]{36}-r\d+$/);
});

test("outbox: exhausted and superseded rows leave the retry set permanently", async () => {
  const env = makeEnv();
  const exhausted = deliveredJob("exhausted@test");
  seedJob(env, exhausted);
  seedOutboxRow(env, exhausted, { id: exhausted.outbox.id, attempts: 5, status: "failed" });
  const superseded = deliveredJob("superseded@test");
  seedJob(env, superseded);
  seedOutboxRow(env, superseded, { id: `${superseded.id}-r0`, revision: 0, attempts: 1, status: "failed" });

  const resend = stubResend();
  try {
    await runCron(env);
  } finally {
    resend.restore();
  }
  assert.equal(resend.calls.length, 0, "neither an exhausted nor a stale-revision row is delivered");
  assert.equal(env.DB.outbox.get(exhausted.outbox.id).status, "failed");
  assert.equal(env.DB.outbox.get(`${superseded.id}-r0`).status, "superseded");
});

test("outbox: only the current revision is delivered after a regenerate", async () => {
  const env = makeEnv({ STUDIO_MAIL_MODE: "resend" });
  const job = deliveredJob("revision@test");
  // Simulate the row left behind by revision 1 plus the revision-2 row.
  const revised = { ...job, revision: 2, outbox: { ...job.outbox, id: `${job.id}-r2` } };
  seedJob(env, revised);
  seedOutboxRow(env, revised, { id: `${job.id}-r1`, revision: 1, attempts: 0, status: "failed", updatedAt: "2026-12-15T00:00:00.000Z" });

  const resend = stubResend();
  try {
    await runCron(env);
  } finally {
    resend.restore();
  }
  assert.equal(resend.calls.length, 1);
  assert.equal(resend.calls[0].key, `${job.id}-r2`);
  assert.equal(env.DB.outbox.get(`${job.id}-r1`).status, "superseded");
});

test("outbox: two concurrent cron runs deliver a row exactly once", async () => {
  const env = makeEnv({ STUDIO_MAIL_MODE: "resend" });
  const job = deliveredJob("concurrent@test");
  seedJob(env, job);
  const resend = stubResend({ delayMs: 15 });
  try {
    await Promise.all([runCron(env), runCron(env)]);
  } finally {
    resend.restore();
  }
  assert.equal(resend.calls.length, 1, "the claim is compare-and-set, so only one run sends");
  assert.equal(jobRecord(env, job.id).outbox.status, "sent");
});

test("outbox: a failure increments attempts once, backs off and persists with the job", async () => {
  const env = makeEnv({ STUDIO_MAIL_MODE: "resend" });
  const job = deliveredJob("failure@test");
  seedJob(env, job);
  const resend = stubResend({ status: 500 });
  try {
    await runCron(env);
  } finally {
    resend.restore();
  }
  const row = env.DB.outbox.get(job.outbox.id);
  assert.equal(row.status, "failed");
  assert.equal(row.attempts, 1, "one send attempt -> one attempt increment");
  assert.ok(Date.parse(row.next_attempt_at) > Date.now(), "backoff is scheduled");
  assert.match(row.last_error, /500/);
  const stored = jobRecord(env, job.id);
  assert.equal(stored.outbox.attempts, 1);
  assert.equal(stored.outbox.status, "failed");

  const second = stubResend();
  try {
    await runCron(env);
  } finally {
    second.restore();
  }
  assert.equal(second.calls.length, 0, "backoff rows are not retried before they are due");
});

test("outbox: five failed attempts exhaust the row and stop retries", async () => {
  const env = makeEnv({ STUDIO_MAIL_MODE: "resend" });
  const job = deliveredJob("exhausting@test");
  seedJob(env, job);
  seedOutboxRow(env, job, { id: job.outbox.id, attempts: 4, status: "failed", nextAttemptAt: null });
  const resend = stubResend({ status: 500 });
  try {
    await runCron(env);
    await runCron(env);
  } finally {
    resend.restore();
  }
  assert.equal(resend.calls.length, 1);
  assert.equal(env.DB.outbox.get(job.outbox.id).status, "exhausted");
  assert.equal(env.DB.outbox.get(job.outbox.id).attempts, 5);
});

test("outbox: a concurrent job write is not overwritten by a late delivery result", async () => {
  const env = makeEnv({ STUDIO_MAIL_MODE: "resend" });
  const job = deliveredJob("conflict@test");
  seedJob(env, job);
  const resend = stubResend({
    onSend: () => {
      // Another writer wins the optimistic lock while mail is in flight.
      const row = env.DB.jobs.get(job.id);
      row.version += 1;
      row.status = "approved";
      row.revision = 3;
      row.data_json = JSON.stringify({ ...JSON.parse(row.data_json), status: "approved", revision: 3, marker: "concurrent-writer" });
    },
  });
  try {
    await runCron(env);
  } finally {
    resend.restore();
  }
  assert.equal(resend.calls.length, 1);
  const stored = jobRecord(env, job.id);
  assert.equal(stored.marker, "concurrent-writer", "the concurrent write survives");
  assert.equal(stored.revision, 3);
  const row = env.DB.outbox.get(job.outbox.id);
  assert.equal(row.status, "failed");
  assert.match(row.last_error, /conflict/i);
});

test("outbox: the sandbox sender never calls an external service", async () => {
  const env = makeEnv({ STUDIO_MAIL_MODE: "sandbox" });
  const job = deliveredJob("sandbox@test");
  seedJob(env, job);
  const resend = stubResend();
  try {
    await runCron(env);
  } finally {
    resend.restore();
  }
  assert.equal(resend.calls.length, 0);
  assert.equal(jobRecord(env, job.id).outbox.status, "captured");
});

// ---------------------------------------------------------------- Finding 3
test("CORS: OPTIONS reflects only allowed origins", async () => {
  const env = makeEnv();
  const evil = await call(env, "/api/studio/intake", { method: "OPTIONS", headers: { Origin: "https://evil.example" } });
  assert.equal(evil.status, 204);
  assert.equal(evil.headers.get("Access-Control-Allow-Origin"), null);

  const same = await call(env, "/api/studio/intake", { method: "OPTIONS", headers: { Origin: ORIGIN } });
  assert.equal(same.headers.get("Access-Control-Allow-Origin"), ORIGIN);

  const preview = await call(env, "/api/studio/intake", { method: "OPTIONS", headers: { Origin: "https://sr-studio-preview.pages.dev" } });
  assert.equal(preview.headers.get("Access-Control-Allow-Origin"), "https://sr-studio-preview.pages.dev");

  const lookalike = await call(env, "/api/studio/intake", { method: "OPTIONS", headers: { Origin: "https://sr-studio-preview.pages.dev.evil.example" } });
  assert.equal(lookalike.headers.get("Access-Control-Allow-Origin"), null);
});

test("CORS: JSON responses never grant an unknown origin", async () => {
  const env = makeEnv();
  const res = await call(env, "/api/studio/version", { headers: { Origin: "https://evil.example" } });
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("Access-Control-Allow-Origin"), null);
});

test("CORS: the deployment identity endpoint reports build and Worker version", async () => {
  const env = makeEnv({ STUDIO_BUILD_SHA: "a".repeat(40), CF_VERSION_METADATA: { id: "version-id", tag: "v-test" } });
  const res = await call(env, "/api/studio/version");
  const body = await res.json();
  assert.equal(body.buildSha, "a".repeat(40));
  assert.equal(body.workerVersion, "version-id");
  assert.equal(body.mailIngest, false);
  assert.equal(body.environment, "staging");
});

test("the root sends visitors to the Studio surface", async () => {
  const env = makeEnv();
  const res = await call(env, "/");
  assert.equal(res.status, 302);
  assert.equal(res.headers.get("Location"), `${ORIGIN}/studio`);
});

// ---------------------------------------------------------------- Finding 4
test("auth: admin token is never accepted from a URL query or JSON body", async () => {
  const env = makeEnv();
  seedJob(env, newJob("auth@test"));

  const viaQuery = await call(env, `/api/studio/admin/jobs?key=${ADMIN_TOKEN}`);
  assert.equal(viaQuery.status, 401);

  const viaBody = await call(env, "/api/studio/admin/action", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jobId: "job-11111111-1111-1111-1111-111111111111", action: "approve", key: ADMIN_TOKEN }),
  });
  assert.equal(viaBody.status, 401);

  const headerOk = await call(env, "/api/studio/admin/jobs", { headers: { "x-studio-admin-key": ADMIN_TOKEN } });
  assert.equal(headerOk.status, 200);
});

test("auth: wrong admin token is rejected", async () => {
  const env = makeEnv();
  const res = await call(env, "/api/studio/admin/jobs", { headers: { "x-studio-admin-key": "wrong-token" } });
  assert.equal(res.status, 401);
});

test("auth: cookie-authenticated POST requires the CSRF header", async () => {
  const env = makeEnv();
  const job = newJob("csrf@test");
  seedJob(env, job);
  const session = forgeSession("admin");
  const cookie = `sr_staging_session=${session}; sr_csrf=csrf-value`;
  const payload = JSON.stringify({ jobId: job.id, action: "approve" });

  const noCsrf = await call(env, "/api/studio/admin/action", {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: payload,
  });
  assert.equal(noCsrf.status, 401);

  const withCsrf = await call(env, "/api/studio/admin/action", {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookie, "x-csrf-token": "csrf-value" },
    body: payload,
  });
  assert.equal(withCsrf.status, 200);
  assert.equal(jobRecord(env, job.id).status, "preview-ready");
});

test("auth: malformed cookies and job ids are rejected without a 500", async () => {
  const env = makeEnv();
  const badCookie = await call(env, "/api/studio/admin/jobs", { headers: { Cookie: "sr_staging_session=%E0%A4%A; sr_csrf=%zz" } });
  assert.equal(badCookie.status, 401);

  const badJobId = await call(env, "/api/studio/admin/action", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-studio-admin-key": ADMIN_TOKEN },
    body: JSON.stringify({ jobId: "job-1' OR 1=1 --", action: "approve" }),
  });
  assert.equal(badJobId.status, 400);

  const badToken = await call(env, "/api/studio/preview-data?token=%E0%A4%A.%E0%A4%A");
  assert.equal(badToken.status, 401);
});

test("auth: the kill switch disables intake and admin", async () => {
  const env = makeEnv({ STUDIO_ENABLED: "false" });
  const admin = await call(env, "/api/studio/admin/jobs", { headers: { "x-studio-admin-key": ADMIN_TOKEN } });
  assert.equal(admin.status, 503);
  const intake = await call(env, "/api/studio/intake", { method: "POST", headers: { "Content-Length": "2" }, body: "{}" });
  assert.equal(intake.status, 503);
});

test("auth: an unset STUDIO_ENABLED fails closed", async () => {
  const env = makeEnv({ STUDIO_ENABLED: undefined });
  const version = await call(env, "/api/studio/version");
  assert.equal((await version.json()).enabled, false);
  const admin = await call(env, "/api/studio/admin/jobs", { headers: { "x-studio-admin-key": ADMIN_TOKEN } });
  assert.equal(admin.status, 503);
});

// ---------------------------------------------------------------- Finding 5
test("headers: every response carries the baseline security headers", async () => {
  const env = makeEnv();
  for (const path of ["/api/studio/version", "/api/studio/preview-data?token=bad"]) {
    const res = await call(env, path);
    assert.equal(res.headers.get("X-Content-Type-Options"), "nosniff");
    assert.equal(res.headers.get("X-Frame-Options"), "DENY");
    assert.equal(res.headers.get("Referrer-Policy"), "no-referrer");
    assert.match(res.headers.get("Content-Security-Policy") || "", /frame-ancestors 'none'/);
    assert.match(res.headers.get("Strict-Transport-Security") || "", /max-age=\d+/);
    assert.match(res.headers.get("X-Robots-Tag") || "", /noindex/);
    assert.match(res.headers.get("Cache-Control") || "", /no-store/);
  }
});

test("upload: a submission without Content-Length is refused before buffering", async () => {
  const env = makeEnv();
  const res = await call(env, "/api/studio/intake", {
    method: "POST",
    headers: { "Content-Type": "multipart/form-data; boundary=b" },
    body: new ReadableStream({ start(c) { c.enqueue(new TextEncoder().encode("--b--\r\n")); c.close(); } }),
    duplex: "half",
  });
  assert.equal(res.status, 411);
});

test("upload: an oversized declared body is refused with 413", async () => {
  const env = makeEnv();
  const fake = {
    url: `${ORIGIN}/api/studio/intake`,
    method: "POST",
    headers: new Headers({ "Content-Type": "multipart/form-data; boundary=b", "Content-Length": String(30 * 1024 * 1024) }),
    formData: async () => { throw new Error("must not be read"); },
  };
  const res = await worker.fetch(fake, env);
  assert.equal(res.status, 413);
});

/** Raw multipart body with an explicit Content-Length (browsers always send one). */
function multipart(fields, files) {
  const boundary = "----studio-test-boundary";
  const chunks = [];
  const enc = new TextEncoder();
  const push = (s) => chunks.push(enc.encode(s));
  for (const [k, v] of Object.entries(fields)) {
    push(`--${boundary}\r\nContent-Disposition: form-data; name="${k}"\r\n\r\n${v}\r\n`);
  }
  for (const f of files) {
    push(`--${boundary}\r\nContent-Disposition: form-data; name="files"; filename="${f.name}"\r\nContent-Type: application/octet-stream\r\n\r\n`);
    chunks.push(f.bytes);
    push("\r\n");
  }
  push(`--${boundary}--\r\n`);
  const parts = chunks.map((c) => (c instanceof Uint8Array ? c : enc.encode(String(c))));
  const total = parts.reduce((n, c) => n + c.length, 0);
  const body = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) {
    body.set(part, offset);
    offset += part.length;
  }
  return new Request(`${ORIGIN}/api/studio/intake`, {
    method: "POST",
    headers: {
      "Content-Type": `multipart/form-data; boundary=${boundary}`,
      "Content-Length": String(total),
    },
    body,
  });
}

function ooxmlBytes() {
  const header = new Uint8Array(30); // 4-byte magic + 26 bytes of the local header
  header.set([0x50, 0x4b, 0x03, 0x04]);
  const name = new TextEncoder().encode("[Content_Types].xml");
  const out = new Uint8Array(header.length + name.length + 8);
  out.set(header);
  out.set(name, 30);
  return out;
}

test("upload: OOXML requires a real package, not just ZIP magic", async () => {
  const env = makeEnv();
  const zipOnly = new Uint8Array(64);
  zipOnly.set([0x50, 0x4b, 0x03, 0x04]);
  const res = await worker.fetch(
    multipart(
      { company: "Acme Trading", email: "buyer@example.test", products: "Steel coils", consent: "true" },
      [
        { name: "real.docx", bytes: ooxmlBytes() },
        { name: "fake.docx", bytes: zipOnly },
      ],
    ),
    env,
  );
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.deepEqual(body.quarantinedFiles, ["fake.docx"]);
  const stored = jobRecord(env, body.jobId);
  assert.deepEqual(stored.acceptedAttachments, ["real.docx"]);
  assert.equal(env.FILES.objects.has(`${body.jobId}/real.docx`), true);
  assert.equal(env.FILES.objects.has(`${body.jobId}/fake.docx`), false);
  assert.equal(env.FILES.objects.get(`${body.jobId}/real.docx`).metadata.contentType, "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
});

test("files: the customer preview route serves images only", async () => {
  const env = makeEnv();
  const job = newJob("files@test");
  seedJob(env, job);
  const token = createPreviewToken(job.id, SECRET, Date.parse(job.previewExpiresAt), job.revision);
  env.FILES.objects.set(`${job.id}/report.pdf`, { bytes: new Uint8Array([1, 2, 3]), metadata: { contentType: "application/pdf" } });
  env.FILES.objects.set(`${job.id}/logo.png`, { bytes: new Uint8Array([0x89, 0x50, 0x4e, 0x47]), metadata: { contentType: "image/png" } });

  const pdf = await call(env, `/api/studio/preview-file?token=${encodeURIComponent(token)}&name=report.pdf`);
  assert.equal(pdf.status, 415);

  const png = await call(env, `/api/studio/preview-file?token=${encodeURIComponent(token)}&name=logo.png`);
  assert.equal(png.status, 200);
  assert.equal(png.headers.get("Content-Type"), "image/png");
  assert.match(png.headers.get("Cache-Control"), /private, no-store/);

  const traversal = await call(env, `/api/studio/preview-file?token=${encodeURIComponent(token)}&name=../../secret.png`);
  assert.equal(traversal.status, 404, "path traversal is neutralised to a flat name");
});

test("files: admin downloads are attachment-only and no-store", async () => {
  const env = makeEnv();
  const job = newJob("admin-file@test");
  seedJob(env, job);
  env.FILES.objects.set(`${job.id}/report.pdf`, { bytes: new Uint8Array([1, 2, 3]), metadata: { contentType: "application/pdf" } });
  const res = await call(env, `/api/studio/admin-file?jobId=${job.id}&name=report.pdf`, { headers: { "x-studio-admin-key": ADMIN_TOKEN } });
  assert.equal(res.status, 200);
  assert.match(res.headers.get("Content-Disposition"), /^attachment;/);
  assert.equal(res.headers.get("X-Content-Type-Options"), "nosniff");
  assert.match(res.headers.get("Cache-Control"), /no-store/);
});

// ---------------------------------------------------------------- Finding 7
test("preview lifecycle: revoke kills the link, regenerate re-issues a new one", async () => {
  const env = makeEnv();
  let job = newJob("lifecycle@test");
  job = applyTransition(job, "approve", { nowIso: NOW, actor: "admin" }).job;
  job = applyTransition(job, "deliver", {
    nowIso: NOW,
    actor: "admin",
    previewLink: "x",
    mailMode: "sandbox",
  }).job;
  seedJob(env, job);

  const tokenRev1 = createPreviewToken(job.id, SECRET, Date.parse(job.previewExpiresAt), 1);
  assert.equal((await call(env, `/api/studio/preview-data?token=${encodeURIComponent(tokenRev1)}`)).status, 200);

  const revoked = await call(env, "/api/studio/admin/action", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-studio-admin-key": ADMIN_TOKEN },
    body: JSON.stringify({ jobId: job.id, action: "revoke-preview" }),
  });
  assert.equal(revoked.status, 200);
  assert.equal((await call(env, `/api/studio/preview-data?token=${encodeURIComponent(tokenRev1)}`)).status, 401);

  const regenerated = await call(env, "/api/studio/admin/action", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-studio-admin-key": ADMIN_TOKEN },
    body: JSON.stringify({ jobId: job.id, action: "regenerate" }),
  });
  assert.equal(regenerated.status, 200);
  const regenBody = await regenerated.json();
  assert.equal(regenBody.revision, 2);
  const stored = jobRecord(env, job.id);
  assert.equal(stored.previewRevokedAt, undefined, "regeneration clears the revocation");
  assert.notEqual(stored.previewExpiresAt, job.previewExpiresAt, "new revision gets a fresh 14-day window");

  const tokenRev2 = createPreviewToken(job.id, SECRET, Date.parse(stored.previewExpiresAt), 2);
  assert.equal((await call(env, `/api/studio/preview-data?token=${encodeURIComponent(tokenRev2)}`)).status, 200);
  assert.equal((await call(env, `/api/studio/preview-data?token=${encodeURIComponent(tokenRev1)}`)).status, 401, "the old revision stays dead");
});

test("preview lifecycle: a rejected job invalidates outstanding tokens", async () => {
  const env = makeEnv();
  let job = newJob("reject@test");
  job = applyTransition(job, "approve", { nowIso: NOW, actor: "admin" }).job;
  seedJob(env, job);
  const token = createPreviewToken(job.id, SECRET, Date.parse(job.previewExpiresAt), 1);
  assert.equal((await call(env, `/api/studio/preview-data?token=${encodeURIComponent(token)}`)).status, 200);

  const rejected = await call(env, "/api/studio/admin/action", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-studio-admin-key": ADMIN_TOKEN },
    body: JSON.stringify({ jobId: job.id, action: "reject" }),
  });
  assert.equal(rejected.status, 200);
  assert.equal((await call(env, `/api/studio/preview-data?token=${encodeURIComponent(token)}`)).status, 401);
  assert.equal((await call(env, "/api/studio/preview-action", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token, action: "approve" }),
  })).status, 401);
});

test("preview data omits internal fields", async () => {
  const env = makeEnv();
  const job = newJob("privacy@test");
  seedJob(env, job);
  const token = createPreviewToken(job.id, SECRET, Date.parse(job.previewExpiresAt), 1);
  const res = await call(env, `/api/studio/preview-data?token=${encodeURIComponent(token)}`);
  const body = await res.json();
  assert.equal(body.job.id, job.id);
  for (const key of ["audit", "outbox", "messageId", "submitterEmail"]) {
    assert.equal(key in body.job, false, `${key} must not be exposed to the customer`);
  }
});

test("inbound mail ingestion stays disabled by default", async () => {
  const env = makeEnv();
  const res = await call(env, "/api/studio/ingest/email", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-studio-admin-key": ADMIN_TOKEN },
    body: JSON.stringify({ messageId: "m@test", from: "a@b.example" }),
  });
  assert.equal(res.status, 503);
});
