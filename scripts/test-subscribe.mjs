// The subscribe Functions against a real SQLite engine with the checked-in D1
// migration. Mail is a local recorder: nothing is sent.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SqliteD1 } from "./studio/sqlite-d1.mjs";
import { onRequest as subscribe } from "../cloudflare/site-preview/functions/api/subscribe.ts";
import { onRequest as unsubscribe } from "../cloudflare/site-preview/functions/api/unsubscribe.ts";
import { CLIENT_LIMIT_PER_HOUR, GLOBAL_LIMIT_PER_HOUR, normalizeEmail, normalizeSourcePath } from "../cloudflare/site-preview/functions/api/_subscribers.ts";

const ORIGIN = "https://sr-home-test.pages.dev";
const migration = readFileSync(new URL("../cloudflare/site-preview/migrations/0001_subscribers.sql", import.meta.url), "utf8");

function database() {
  const db = new SqliteD1({ seed: false });
  db.raw.exec(migration);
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

test("the same address again is reported as already subscribed, once stored", async () => {
  const db = database();
  await post({ SUBSCRIBERS_DB: db }, { email: "reader@example.com", path: "/blog" });
  const res = await post({ SUBSCRIBERS_DB: db }, { email: "READER@example.com", path: "/blog" });
  assert.deepEqual(res.body, { ok: true, status: "already", notification: "off" });
  assert.equal(rows(db).length, 1);
});

test("unsubscribe asks on GET, acts on POST, and subscribing again reactivates", async () => {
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
  assert.equal(again.body.status, "subscribed");
  assert.equal(rows(db)[0].status, "active");
  assert.equal(rows(db)[0].unsubscribe_token, token, "old links keep working");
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

test("mail: the admin notice and the optional confirmation go out once, for new subscriptions only", async () => {
  const db = database();
  const sent = [];
  const env = { SUBSCRIBERS_DB: db, EMAIL: { send: async (m) => sent.push(m) }, MAIL_FROM: "insight@example.org", MAIL_ADMIN: "admin@example.org" };
  assert.equal((await post(env, { email: "a@b.co", path: "/blog" })).body.notification, "queued");
  await post(env, { email: "a@b.co", path: "/blog" });
  assert.equal(sent.length, 1);
  assert.equal(sent[0].to, "admin@example.org");

  await post({ ...env, MAIL_WELCOME: "on" }, { email: "c@d.co", path: "/blog" });
  assert.equal(sent.length, 3);
  assert.equal(sent[2].to, "c@d.co");
  assert.match(sent[2].text, new RegExp(`${ORIGIN}/api/unsubscribe\\?token=[0-9a-f]{48}`));
  assert.match(sent[2].headers["List-Unsubscribe"], /^<https:/);
});

test("mail: a failing send or a half-configured binding cannot fail the subscription", async () => {
  const db = database();
  const failing = { SUBSCRIBERS_DB: db, EMAIL: { send: async () => { throw Object.assign(new Error("no"), { code: "E_RECIPIENT_PLAN_RESTRICTED" }); } }, MAIL_FROM: "insight@example.org", MAIL_ADMIN: "admin@example.org", MAIL_WELCOME: "on" };
  assert.equal((await post(failing, { email: "a@b.co" })).body.status, "subscribed");
  const noSender = { SUBSCRIBERS_DB: db, EMAIL: { send: async () => assert.fail("must not send") }, MAIL_ADMIN: "admin@example.org" };
  assert.equal((await post(noSender, { email: "c@d.co" })).body.notification, "off");
  assert.equal(rows(db).length, 2);
});
