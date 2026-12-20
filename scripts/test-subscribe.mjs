// The subscribe Functions against a real SQLite engine with the checked-in D1
// migration. Mail is a local recorder: nothing is sent.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";
import { SqliteD1 } from "./studio/sqlite-d1.mjs";
import { onRequest as subscribe } from "../cloudflare/site-preview/functions/api/subscribe.ts";
import { onRequest as unsubscribe } from "../cloudflare/site-preview/functions/api/unsubscribe.ts";
import { CLIENT_LIMIT_PER_HOUR, GLOBAL_LIMIT_PER_HOUR, MAX_BODY_BYTES, normalizeEmail, normalizeSourcePath, readBounded } from "../cloudflare/site-preview/functions/api/_subscribers.ts";
import { sendSubscriptionMail } from "../cloudflare/mail-relay/messages.ts";
import { runWeeklyDigest, weeklyMessage, digestQuotaState } from "../cloudflare/mail-relay/weekly.ts";
import { proxySubscription } from "../src/lib/subscribe-proxy.ts";
import {
  normalizeTenderBucketPreferences,
  tenderDigestSourcePath,
  tenderMatchesBucket,
} from "../src/lib/tender-buckets.ts";

const require = createRequire(import.meta.url);
const ORIGIN = "https://sr-home-test.pages.dev";
const migration = readFileSync(new URL("../cloudflare/site-preview/migrations/0001_subscribers.sql", import.meta.url), "utf8");

function database() {
  const db = new SqliteD1({ seed: false });
  db.raw.exec(migration);
  db.raw.exec(readFileSync(new URL("../cloudflare/site-preview/migrations/0002_tender_digest_queue.sql", import.meta.url), "utf8"));
  return db;
}

async function post(env, body, { headers = {}, ip = "203.0.113.7", method = "POST" } = {}) {
  const pending = [];
  const request = new Request(`${ORIGIN}/api/subscribe`, {
    method,
    headers: { "Content-Type": "application/json", Origin: ORIGIN, "CF-Connecting-IP": ip, ...headers },
    body: method === "POST" ? (typeof body === "string" ? body : JSON.stringify(body)) : undefined,
  });
  const response = await subscribe({ request, env, waitUntil: (p) => pending.push(p) });
  await Promise.all(pending);
  assert.match(response.headers.get("x-robots-tag"), /noindex/);
  return { status: response.status, body: await response.json() };
}
const rows = (db) => db.query("SELECT * FROM subscribers").map((r) => ({ ...r }));

test("weekly digest merges buckets and fails closed without account quota", async () => {
  const db = database();
  const sent = [];
  const env = { SUBSCRIBERS_DB: db, MAIL_FROM: "test@example.org", EMAIL: { send: async (mail) => sent.push(mail) } };
  const now = new Date("2026-12-20T02:00:00Z");
  const sample = JSON.parse(readFileSync("src/content/blog/insights-phase1.json", "utf8")).articles.find(a => a.tender?.status === "open");
  const path = "/tenders/radar/weekly/Netherlands/Port%20equipment/90d";
  assert.match(weeklyMessage(path, [sample], now, true).subject, /^\[TEST\]/);
  assert.equal(weeklyMessage(path, [sample], now), null);
  assert.equal(weeklyMessage("/tenders/radar/weekly/%XX/all/all", [sample], now, true), null);
  const notices = [{ slug: "fixture", tender: { ...sample.tender, source: "fixture", title: "Crane procurement" } }];
  const prefs = { country: "Netherlands", category: "Port equipment", deadline: "90d" };
  let ipIndex = 1;
  for (const [id, overrides] of Object.entries({ match: {}, match2: {}, country: { country: "Poland" }, category: { category: "Structural steel" }, deadline: { deadline: "30d" }, removed: {} })) {
    const response = await post(env, { email: id + "@example.org", tender_bucket: { ...prefs, ...overrides } }, { ip: `203.0.113.${ipIndex++}` });
    assert.equal(response.status, 200);
  }
  db.raw.exec("UPDATE subscribers SET status='unsubscribed' WHERE email='removed@example.org'");
  await runWeeklyDigest(env, notices, now);
  assert.equal(sent.length, 0);
  env.DIGEST_ENABLED = "on";
  const results = await Promise.allSettled([runWeeklyDigest(env, notices, now), runWeeklyDigest(env, notices, now)]);
  assert.ok(results.every(r => r.status === "rejected" && /quota unavailable/.test(r.reason.message)));
  assert.equal(sent.length, 0);
  assert.equal(db.query("SELECT * FROM tender_digest_buckets").length, 1);
  await assert.rejects(runWeeklyDigest(env, notices, new Date("2026-12-21T02:00:00Z")), /quota unavailable/);
  assert.equal(db.query("SELECT * FROM tender_digest_buckets").length, 2);
});

test("quota boundaries fail closed", () => {
  assert.equal(digestQuotaState(79, 100), "ok");
  assert.equal(digestQuotaState(80, 100), "warn");
  assert.equal(digestQuotaState(89, 100), "warn");
  assert.equal(digestQuotaState(90, 100), "stop");
  assert.equal(digestQuotaState(NaN, 100), "stop");
});

test("a new address is stored with source, time, token and status", async () => {
  const db = database();
  const res = await post({ SUBSCRIBERS_DB: db }, { email: "  Reader@Example.COM ", path: "/blog/some-article" });
  assert.deepEqual(res, { status: 200, body: { ok: true, status: "subscribed", notification: "off" } });
  const [row] = rows(db);
  assert.equal(row.email, "reader@example.com");
  assert.equal(row.source_path, "/blog/some-article");
  assert.equal(row.status, "active");
  assert.match(row.unsubscribe_token, /^[0-9a-f]{48}$/);
  assert.ok(!Number.isNaN(Date.parse(row.created_at)));
});

test("tender digest preferences are validated and persisted without a schema change", async () => {
  const db = database();
  const selected = await post({ SUBSCRIBERS_DB: db }, {
    email: "radar@example.com",
    path: "/",
    tender_bucket: {
      country: "Netherlands",
      category: "Port equipment",
      deadline: "90d",
      frequency: "weekly",
    },
  });
  assert.equal(selected.status, 200);
  assert.equal(
    rows(db).find((row) => row.email === "radar@example.com").source_path,
    "/tenders/radar/weekly/Netherlands/Port%20equipment/90d",
  );

  const defaults = await post({ SUBSCRIBERS_DB: db }, {
    email: "default@example.com",
    path: "/blog",
    tender_bucket: {},
  });
  assert.equal(defaults.status, 200);
  assert.equal(
    rows(db).find((row) => row.email === "default@example.com").source_path,
    "/tenders/radar/weekly/all/all/all",
  );

  const invalid = await post({ SUBSCRIBERS_DB: db }, {
    email: "invalid@example.com",
    tender_bucket: { country: "../evil", deadline: "30d", frequency: "weekly" },
  });
  assert.equal(invalid.status, 400);
  assert.match(invalid.body.error, /tender digest preferences/i);
  assert.equal(rows(db).length, 2);
});

test("tender digest defaults to all/weekly and never includes closed or archived notices", () => {
  const defaults = normalizeTenderBucketPreferences({});
  assert.deepEqual(defaults, { country: "", category: "", deadline: "all", frequency: "weekly" });
  const selected = normalizeTenderBucketPreferences({
    country: "Netherlands",
    category: "Port equipment",
    deadline: "90d",
    frequency: "weekly",
  });
  assert.equal(tenderDigestSourcePath(selected), "/tenders/radar/weekly/Netherlands/Port%20equipment/90d");
  assert.equal(normalizeTenderBucketPreferences({ deadline: "7d" }), null);
  assert.equal(normalizeTenderBucketPreferences({ frequency: "daily" }), null);

  const now = new Date("2026-12-20T00:00:00Z");
  const open = { country: "Netherlands", category: "Port equipment", deadline: "2027-02-28", status: "open" };
  assert.equal(tenderMatchesBucket(open, defaults, now), true);
  assert.equal(tenderMatchesBucket(open, { ...defaults, deadline: "90d" }, now), true);
  assert.equal(tenderMatchesBucket(open, { ...defaults, deadline: "60d" }, now), false);
  assert.equal(tenderMatchesBucket({ ...open, status: "closed" }, defaults, now), false);
  assert.equal(tenderMatchesBucket({ ...open, status: "archived" }, defaults, now), false);
});

test("the same address again is reported as already subscribed, once stored", async () => {
  const db = database();
  await post({ SUBSCRIBERS_DB: db }, { email: "reader@example.com", path: "/blog" });
  const res = await post({ SUBSCRIBERS_DB: db }, { email: "READER@example.com", path: "/blog" });
  assert.deepEqual(res.body, { ok: true, status: "already", notification: "off" });
  assert.equal(rows(db).length, 1);
});

test("unsubscribe asks on GET, acts on POST, and the public form cannot undo it", async () => {
  const db = database();
  await post({ SUBSCRIBERS_DB: db }, { email: "reader@example.com", path: "/blog" });
  const token = rows(db)[0].unsubscribe_token;
  const call = (method, value = token) => unsubscribe({ request: new Request(`${ORIGIN}/api/unsubscribe?token=${value}`, { method }), env: { SUBSCRIBERS_DB: db } });

  const asked = await call("GET");
  assert.equal(asked.status, 200);
  assert.match(await asked.text(), /<form method="post">/);
  assert.equal(rows(db)[0].status, "active", "a link scanner changes nothing");

  assert.equal((await call("POST")).status, 200);
  assert.equal(rows(db)[0].status, "unsubscribed");
  assert.equal((await call("POST", "0".repeat(48))).status, 404);
  assert.equal((await call("GET", "<script>")).status, 404);

  const again = await post({ SUBSCRIBERS_DB: db }, { email: "reader@example.com", path: "/blog" });
  assert.equal(again.status, 409);
  assert.equal(again.body.ok, false);
  assert.match(again.body.error, /unsubscribed/);
  assert.equal(rows(db)[0].status, "unsubscribed");
});

test("bad input is refused and stores nothing", async () => {
  const db = database();
  const env = { SUBSCRIBERS_DB: db };
  for (const email of ["", "plain", "a@b", "a@@b.co", ".a@b.co", "a..b@c.co", "a b@c.co", "a@-c.co", `${"x".repeat(65)}@c.co`, 42]) {
    assert.equal(normalizeEmail(email), "", String(email));
  }
  assert.equal(normalizeEmail("first.last+tag@mail.example.co.th"), "first.last+tag@mail.example.co.th");
  assert.equal((await post(env, { email: "nope" })).status, 400);
  assert.equal((await post(env, "{not json")).status, 400);
  assert.equal((await post(env, "null")).status, 400);
  assert.equal((await post(env, { email: "a@b.co", company_fax: "1" })).body.ok, false, "honeypot never reports success");
  assert.equal((await post(env, { email: "a@b.co", pad: "x".repeat(3000) })).status, 413);
  assert.equal((await post(env, { email: "a@b.co", pad: "\u4e2d".repeat(800) })).status, 413, "the limit counts bytes");
  assert.equal((await post(env, { email: "a@b.co" }, { headers: { Origin: "https://evil.example" } })).status, 403);
  assert.equal((await post(env, { email: "a@b.co" }, { headers: { "Content-Type": "text/plain" } })).status, 415);
  assert.equal((await post(env, null, { method: "GET" })).status, 405);
  assert.equal(rows(db).length, 0);
  for (const path of ["https://evil.example/", "//evil.example", "/a b", `/${"a".repeat(300)}`, undefined]) assert.equal(normalizeSourcePath(path), "/");
});

test("attempts are limited per visitor and overall, without storing addresses of visitors", async () => {
  const db = database();
  const env = { SUBSCRIBERS_DB: db };
  for (let i = 0; i < CLIENT_LIMIT_PER_HOUR; i++) assert.equal((await post(env, { email: `r${i}@example.com` })).status, 200);
  assert.equal((await post(env, { email: "more@example.com" })).status, 429);
  assert.equal((await post(env, { email: "other@example.com" }, { ip: "198.51.100.1" })).status, 200);
  assert.doesNotMatch(JSON.stringify(db.query("SELECT * FROM subscribe_attempts")), /203\.0\.113|198\.51\.100/);
  db.exec("UPDATE subscribe_attempts SET count = ? WHERE client = '*'", GLOBAL_LIMIT_PER_HOUR);
  assert.equal((await post(env, { email: "late@example.com" }, { ip: "198.51.100.2" })).status, 429);
});

test("missing or failing storage answers 503, never success and never 500", async () => {
  assert.equal((await post({}, { email: "a@b.co" })).status, 503);
  const broken = { prepare: () => { throw new Error("D1_ERROR"); } };
  const res = await post({ SUBSCRIBERS_DB: broken }, { email: "a@b.co" });
  assert.equal(res.status, 503);
  assert.equal(res.body.ok, false);
});

test("a body without a declared length is cut off at the limit, not buffered", async () => {
  let pulled = 0;
  let cancelled = false;
  const endless = new ReadableStream({
    pull: (c) => { pulled++; c.enqueue(new Uint8Array(1024)); },
    cancel: () => { cancelled = true; },
  });
  assert.equal(await readBounded(new Request(ORIGIN, { method: "POST", body: endless, duplex: "half" }), MAX_BODY_BYTES), null);
  assert.ok(cancelled);
  assert.ok(pulled <= 5, `read ${pulled} chunks`);
});

test("traffic over a limit writes nothing", async () => {
  const db = database();
  const env = { SUBSCRIBERS_DB: db };
  for (let i = 0; i < CLIENT_LIMIT_PER_HOUR; i++) await post(env, { email: `r${i}@example.com` });
  const writes = () => db.query("SELECT total_changes() AS n")[0].n;
  const before = writes();
  for (let i = 0; i < 3; i++) assert.equal((await post(env, { email: "more@example.com" })).status, 429);
  assert.equal(writes(), before);
});

test("concurrent attempts at a limit are admitted once, and the refused ones change nothing", async () => {
  const db = database();
  const env = { SUBSCRIBERS_DB: db };
  const counts = () => Object.fromEntries(db.query("SELECT client = '*' AS everyone, count FROM subscribe_attempts").map((r) => [r.everyone ? "all" : "one", r.count]));
  for (let i = 0; i < CLIENT_LIMIT_PER_HOUR - 1; i++) await post(env, { email: `r${i}@example.com` });
  const results = await Promise.all([1, 2, 3, 4].map((i) => post(env, { email: `c${i}@example.com` })));
  assert.deepEqual(results.map((r) => r.status).sort(), [200, 429, 429, 429]);
  assert.deepEqual(counts(), { one: CLIENT_LIMIT_PER_HOUR, all: CLIENT_LIMIT_PER_HOUR });

  db.exec("UPDATE subscribe_attempts SET count = ? WHERE client = '*'", GLOBAL_LIMIT_PER_HOUR - 1);
  const others = await Promise.all([1, 2, 3].map((i) => post(env, { email: `o${i}@example.com` }, { ip: `198.51.100.${i}` })));
  assert.deepEqual(others.map((r) => r.status).sort(), [200, 429, 429]);
  const buckets = db.query("SELECT client = '*' AS everyone, count FROM subscribe_attempts");
  assert.equal(buckets.length, 3, "a visitor refused by the overall limit gets no bucket");
  assert.equal(buckets.find((r) => r.everyone).count, GLOBAL_LIMIT_PER_HOUR);
});

test("GET answers 405 only when the database and its tables are there", async () => {
  const get = async (env) => (await post(env, null, { method: "GET" })).status;
  assert.equal(await get({ SUBSCRIBERS_DB: database() }), 405);
  assert.equal(await get({}), 503);
  assert.equal(await get({ SUBSCRIBERS_DB: new SqliteD1({ seed: false }) }), 503, "migration not applied");
});

test("the mailer hears about new subscriptions only, and cannot fail one", async () => {
  const db = database();
  const told = [];
  const env = { SUBSCRIBERS_DB: db, MAILER: { subscribed: async (s) => told.push(s) } };
  assert.equal((await post(env, { email: "a@b.co", path: "/blog" })).body.notification, "queued");
  await post(env, { email: "a@b.co", path: "/blog" });
  assert.deepEqual(told, [{ email: "a@b.co", sourcePath: "/blog", token: rows(db)[0].unsubscribe_token }]);
  const failing = { SUBSCRIBERS_DB: db, MAILER: { subscribed: () => { throw new Error("relay down"); } } };
  assert.equal((await post(failing, { email: "c@d.co" })).body.status, "subscribed");
  assert.equal(rows(db).length, 2);
});

test("the subscribe edge honors the configured site origin and trusted proxy client IP", async () => {
  const db = database();
  const env = { SUBSCRIBERS_DB: db, SITE_ORIGIN: "https://www.sourcerating.com", EDGE_PROXY_SECRET: "proxy-secret" };
  const call = (origin, headers, email) =>
    subscribe({
      request: new Request(`${ORIGIN}/api/subscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Origin: origin, "CF-Connecting-IP": "198.51.100.9", ...headers },
        body: JSON.stringify({ email }),
      }),
      env,
      waitUntil: () => {},
    });
  const trusted = { "x-sr-proxy-secret": "proxy-secret" };
  assert.equal((await call("https://www.sourcerating.com", { ...trusted, "x-sr-client-ip": "203.0.113.50" }, "a@example.com")).status, 200);
  assert.equal((await call("https://www.sourcerating.com", { ...trusted, "x-sr-client-ip": "203.0.113.51" }, "b@example.com")).status, 200);
  assert.equal(db.query("SELECT client FROM subscribe_attempts").length, 3, "two forwarded clients plus the global bucket");
  const before = db.query("SELECT count(*) AS n FROM subscribe_attempts")[0].n;
  assert.equal((await call("https://www.sourcerating.com", { "x-sr-client-ip": "203.0.113.52" }, "c@example.com")).status, 200);
  assert.equal((await call("https://www.sourcerating.com", { "x-sr-client-ip": "203.0.113.53" }, "d@example.com")).status, 200);
  assert.equal(db.query("SELECT count(*) AS n FROM subscribe_attempts")[0].n, before + 1, "an untrusted forwarded IP shares the real edge bucket");
  assert.equal((await call("https://evil.example", { ...trusted, "x-sr-client-ip": "203.0.113.54" }, "e@example.com")).status, 403);
});

test("the Next/Vercel subscribe proxy keeps the edge contract and requires configuration", async () => {
  const oldFetch = globalThis.fetch;
  const oldUpstream = process.env.SUBSCRIBE_UPSTREAM;
  const oldSecret = process.env.SUBSCRIBE_PROXY_SECRET;
  try {
    delete process.env.SUBSCRIBE_UPSTREAM;
    delete process.env.SUBSCRIBE_PROXY_SECRET;
    const unconfigured = await proxySubscription(new Request("https://www.sourcerating.com/api/subscribe"), "subscribe");
    assert.equal(unconfigured.status, 503);
    assert.equal(unconfigured.headers.get("x-robots-tag"), "noindex, nofollow");
    assert.equal(unconfigured.headers.get("cache-control"), "no-store");

    process.env.SUBSCRIBE_UPSTREAM = "https://subscribe.example.test";
    process.env.SUBSCRIBE_PROXY_SECRET = "server-secret";
    let seen;
    globalThis.fetch = async (url, init) => {
      seen = { url: String(url), init };
      return new Response(JSON.stringify({ ok: true, status: "subscribed", notification: "off" }), {
        status: 200,
        headers: { "Content-Type": "application/json", "X-Robots-Tag": "noindex, nofollow" },
      });
    };
    const payload = JSON.stringify({ email: "ok@example.com", path: "/blog" });
    const proxied = await proxySubscription(new Request("https://www.sourcerating.com/api/subscribe", {
      method: "POST",
      headers: {
        Origin: "https://www.sourcerating.com",
        "Content-Type": "application/json",
        "x-forwarded-for": "203.0.113.8, 10.0.0.1",
      },
      body: payload,
    }), "subscribe");
    assert.equal(proxied.status, 200);
    assert.equal(proxied.headers.get("cache-control"), "no-store");
    assert.equal(proxied.headers.get("x-robots-tag"), "noindex, nofollow");
    assert.deepEqual(await proxied.json(), { ok: true, status: "subscribed", notification: "off" });
    assert.equal(seen.url, "https://subscribe.example.test/api/subscribe");
    assert.equal(seen.init.method, "POST");
    assert.equal(seen.init.headers.get("origin"), "https://www.sourcerating.com");
    assert.equal(seen.init.headers.get("x-sr-proxy-secret"), "server-secret");
    assert.equal(seen.init.headers.get("x-sr-client-ip"), "203.0.113.8");
    assert.equal(seen.init.body, payload);

    const badOrigin = await proxySubscription(new Request("https://www.sourcerating.com/api/subscribe", {
      method: "POST",
      headers: { Origin: "https://evil.example", "Content-Type": "application/json" },
      body: "{}",
    }), "subscribe");
    assert.equal(badOrigin.status, 403);
    const badType = await proxySubscription(new Request("https://www.sourcerating.com/api/subscribe", {
      method: "POST",
      headers: { Origin: "https://www.sourcerating.com", "Content-Type": "text/plain" },
      body: "{}",
    }), "subscribe");
    assert.equal(badType.status, 415);
    const tooBig = await proxySubscription(new Request("https://www.sourcerating.com/api/subscribe", {
      method: "POST",
      headers: { Origin: "https://www.sourcerating.com", "Content-Type": "application/json" },
      body: JSON.stringify({ pad: "x".repeat(3000) }),
    }), "subscribe");
    assert.equal(tooBig.status, 413);
  } finally {
    globalThis.fetch = oldFetch;
    if (oldUpstream === undefined) delete process.env.SUBSCRIBE_UPSTREAM;
    else process.env.SUBSCRIBE_UPSTREAM = oldUpstream;
    if (oldSecret === undefined) delete process.env.SUBSCRIBE_PROXY_SECRET;
    else process.env.SUBSCRIBE_PROXY_SECRET = oldSecret;
  }
});

test("the relay sends only its own two messages, from its own settings", async () => {
  const sent = [];
  const env = { EMAIL: { send: async (m) => sent.push(m) }, MAIL_FROM: "insight@example.org", MAIL_ADMIN: "admin@example.org", SITE_ORIGIN: ORIGIN };
  const subscriber = { email: "a@b.co", sourcePath: "/blog", token: "a".repeat(48) };

  await sendSubscriptionMail(env, { ...subscriber, to: "x@evil.example", subject: "spam", from: "x@evil.example" });
  assert.deepEqual(sent.map((m) => [m.to, m.from, m.subject]), [["admin@example.org", "insight@example.org", "New SR Insight subscriber"]]);

  sent.length = 0;
  await sendSubscriptionMail({ ...env, MAIL_WELCOME: "on" }, subscriber);
  assert.deepEqual(sent.map((m) => [m.to, m.from, m.subject]), [
    ["admin@example.org", "insight@example.org", "New SR Insight subscriber"],
    ["a@b.co", "insight@example.org", "You are subscribed to SR Insight"],
  ]);
  const link = `${ORIGIN}/api/unsubscribe?token=${subscriber.token}`;
  assert.ok(sent[1].text.includes(`Unsubscribe at any time: ${link}\n`));
  assert.deepEqual(sent[1].headers, { "List-Unsubscribe": `<${link}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" });

  sent.length = 0;
  await sendSubscriptionMail(env, { ...subscriber, email: "a@b.co\r\nBcc: x@evil.example" });
  await sendSubscriptionMail(env, { ...subscriber, token: "https://evil.example" });
  await sendSubscriptionMail({ ...env, MAIL_FROM: undefined }, subscriber);
  assert.equal(sent.length, 0);

  const failing = { ...env, EMAIL: { send: async () => { throw Object.assign(new Error("no"), { code: "E_RECIPIENT_PLAN_RESTRICTED" }); } } };
  await sendSubscriptionMail(failing, subscriber);
});

test("the form is built only where /api/subscribe exists", () => {
  const source = readFileSync(new URL("../src/components/editorial/NewsletterSignup.tsx", import.meta.url), "utf8");
  const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  const moduleRequire = (id) => id === "@/lib/tender-buckets"
    ? { normalizeTenderBucketPreferences, TENDER_DEADLINE_WINDOWS: ["all", "30d", "60d", "90d"] }
    : require(id);
  const render = (env, props = {}) => {
    const loaded = { exports: {} };
    new Function("require", "module", "exports", "process", code)(moduleRequire, loaded, loaded.exports, { env });
    return renderToStaticMarkup(createElement(loaded.exports.NewsletterSignup, props));
  };
  assert.equal(render({}), "");
  assert.match(render({ NEXT_PUBLIC_STATIC_PREVIEW: "1" }), /sr-subscribe/);
  assert.match(render({ NEXT_PUBLIC_SUBSCRIBE_ENABLED: "1" }), /sr-subscribe/);
  assert.doesNotMatch(render({ NEXT_PUBLIC_SUBSCRIBE_ENABLED: "1" }), /data-tender-bucket-preferences/);

  const tender = render({ NEXT_PUBLIC_SUBSCRIBE_ENABLED: "1" }, {
    tenderOptions: {
      countries: ["Germany", "Netherlands"],
      categories: ["Port equipment"],
    },
  });
  assert.match(tender, /data-tender-bucket-preferences/);
  assert.match(tender, /Tender digest · Weekly · Open only/);
  assert.match(tender, /name="tender_country"/);
  assert.match(tender, /name="tender_category"/);
  assert.match(tender, /name="tender_deadline"/);
  assert.match(tender, /All countries/);
  assert.match(tender, /All categories/);
  assert.match(tender, /All deadlines/);
});
