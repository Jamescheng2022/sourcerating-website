// Production Cloudflare candidate contracts: host-aware indexing middleware,
// form/risk handlers shared with Next, and the production Pages package.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { onRequest as prodMiddleware } from "../cloudflare/site-prod/functions/_middleware.ts";
import { onRequest as prodSearchDomain } from "../cloudflare/site-prod/functions/api/domains/search.ts";
import { onRequest as prodCheckDomain } from "../cloudflare/site-prod/functions/api/domains/check.ts";
import { sendLeadMail } from "../cloudflare/mail-relay/messages.ts";
import { handleContact } from "../src/lib/contact-handler.ts";
import { handleRiskScreen } from "../src/lib/risk-screen-handler.ts";
import { SqliteD1 } from "./studio/sqlite-d1.mjs";
import { LOCALE_CODES } from "../src/lib/studio/i18n.ts";
import { QUOTE_CHOICE_COPY, OTHER_TEMPLATE } from "../src/lib/studio/quote-choice-i18n.ts";
import { parseV2Hash } from "../src/lib/studio/v2.ts";
import { FEED_ORDER } from "../src/lib/studio/catalog.ts";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const PROD = "https://www.sourcerating.com";
const APEX = "https://sourcerating.com";
const CANDIDATE = "https://sr-home-prod.pages.dev";
const HTML = '<!doctype html><html><head><meta name="robots" content="index, follow"/></head><body>ok</body></html>';

function resetLimits() {
  globalThis.__sourceRatingRateLimits?.clear();
}

function middlewareCall(url, init, response = new Response(HTML, { status: 200, headers: { "Content-Type": "text/html" } })) {
  return prodMiddleware({ request: new Request(url, init), next: async () => response.clone() });
}

test("production middleware keeps pages.dev noindex and production hosts indexable", async () => {
  const candidate = await middlewareCall(`${CANDIDATE}/`);
  assert.equal(candidate.status, 200);
  assert.match(candidate.headers.get("x-robots-tag"), /noindex/);
  assert.equal(candidate.headers.get("x-content-type-options"), "nosniff");
  assert.equal(candidate.headers.get("x-frame-options"), "DENY");

  const prod = await middlewareCall(`${PROD}/`);
  assert.equal(prod.status, 200);
  assert.equal(prod.headers.get("x-robots-tag"), null);
  const apex = await middlewareCall(`${APEX}/`);
  assert.equal(apex.headers.get("x-robots-tag"), null);

  for (const path of ["/", "/?topic=All", "/?page=2", "/blog", "/blog?topic=All", "/blog?page=2"]) {
    assert.equal((await middlewareCall(`${PROD}${path}`)).headers.get("x-robots-tag"), null, path);
  }
  for (const path of ["/?q=calibrated", "/?topic=Markets", "/?topic=Tenders", "/?topic=Tenders&country=Poland&status=open", "/?q=calibrated&topic=Markets", "/blog?q=calibrated", "/blog?topic=Markets", "/blog?topic=Tenders&country=Netherlands&status=open", "/blog?q=calibrated&topic=Markets"]) {
    assert.equal((await middlewareCall(`${PROD}${path}`)).headers.get("x-robots-tag"), "noindex, follow", path);
  }

  const candidateRobots = await middlewareCall(`${CANDIDATE}/robots.txt`);
  assert.match(await candidateRobots.text(), /^Disallow:\s*\/\s*$/m);
  assert.match(candidateRobots.headers.get("x-robots-tag"), /noindex/);
  const prodRobots = await middlewareCall(`${PROD}/robots.txt`, {}, new Response("User-agent: *\nAllow: /\n"));
  assert.match(await prodRobots.text(), /^Allow:\s*\/\s*$/m);
  assert.equal(prodRobots.headers.get("x-robots-tag"), null);
});

test("production build flags separate Cloudflare production from preview isolation", () => {
  const seo = read("../src/lib/studio/seo.ts");
  assert.match(seo, /STUDIO_STATIC_EXPORT === "true"/);
  assert.match(seo, /SITE_PRODUCTION_EXPORT !== "true"/);
  assert.match(read("../src/app/blog/page.tsx"), /STUDIO_PREVIEW_BUILD/);
  assert.match(read("../src/app/blog/page.tsx"), /SITE_PRODUCTION_EXPORT/);
  assert.match(read("../src/app/layout.tsx"), /robots: \{ index: !STUDIO_PREVIEW_BUILD/);
  const build = read("../scripts/site/build-prod.mjs");
  assert.match(build, /STUDIO_STATIC_EXPORT: "true"/);
  assert.match(build, /SITE_PRODUCTION_EXPORT: "true"/);
  assert.match(build, /NEXT_PUBLIC_SUBSCRIBE_ENABLED: "1"/);
  assert.match(build, /delete env\.NEXT_PUBLIC_STATIC_PREVIEW/);
  assert.doesNotMatch(build, /applyPreviewIsolation/);
  assert.doesNotMatch(build, /NEXT_PUBLIC_STATIC_PREVIEW: "1"/);
});

test("contact handler validates, rejects cross-origin, and sends only with a Resend key", async () => {
  resetLimits();
  const oldFetch = globalThis.fetch;
  try {
    const invalid = await handleContact(new Request(`${CANDIDATE}/api/contact`, {
      method: "POST",
      headers: { Origin: CANDIDATE, "Content-Type": "application/json", "CF-Connecting-IP": "203.0.113.1" },
      body: "{}",
    }), {});
    assert.equal(invalid.status, 400);

    const cross = await handleContact(new Request(`${CANDIDATE}/api/contact`, {
      method: "POST",
      headers: { Origin: "https://evil.example", "Content-Type": "application/json", "CF-Connecting-IP": "203.0.113.2" },
      body: "{}",
    }), {});
    assert.equal(cross.status, 403);

    let called = false;
    globalThis.fetch = async () => { called = true; return new Response("{}", { status: 200 }); };
    const trap = await handleContact(new Request(`${CANDIDATE}/api/contact`, {
      method: "POST",
      headers: { Origin: CANDIDATE, "Content-Type": "application/json", "CF-Connecting-IP": "203.0.113.3" },
      body: JSON.stringify({ name: "A", email: "a@b.co", message: "x", fax_number: "spam" }),
    }), {});
    assert.equal(trap.status, 200);
    assert.equal(called, false);

    const unconfigured = await handleContact(new Request(`${CANDIDATE}/api/contact`, {
      method: "POST",
      headers: { Origin: CANDIDATE, "Content-Type": "application/json", "CF-Connecting-IP": "203.0.113.4" },
      body: JSON.stringify({ name: "A", email: "a@b.co", message: "hello" }),
    }), {});
    assert.equal(unconfigured.status, 503);

    let sent;
    globalThis.fetch = async (url, init) => {
      sent = { url: String(url), body: JSON.parse(init.body) };
      return new Response(JSON.stringify({ id: "test" }), { status: 200, headers: { "Content-Type": "application/json" } });
    };
    const ok = await handleContact(new Request(`${CANDIDATE}/api/contact`, {
      method: "POST",
      headers: { Origin: CANDIDATE, "Content-Type": "application/json", "CF-Connecting-IP": "203.0.113.5" },
      body: JSON.stringify({ name: "A", email: "a@b.co", message: "hello" }),
    }), { RESEND_API_KEY: "test-resend-key" });
    assert.equal(ok.status, 200);
    assert.equal(sent.url, "https://api.resend.com/emails");
    assert.deepEqual(sent.body.to, ["contact@sourcerating.com"]);
    assert.equal(sent.body.reply_to, "a@b.co");
    assert.match(sent.body.text, /Name: A/);
  } finally {
    globalThis.fetch = oldFetch;
    resetLimits();
  }
});

test("risk-screen handler validates, falls back to rules, and can use DeepSeek plus Resend", async () => {
  resetLimits();
  const oldFetch = globalThis.fetch;
  const valid = {
    name: "Buyer",
    email: "buyer@example.com",
    supplier: "Example Factory",
    category: "Structural steel",
    stage: "Before deposit",
    concern: "Need to verify factory and certificate traceability before deposit",
    source: "test",
  };
  try {
    const invalid = await handleRiskScreen(new Request(`${CANDIDATE}/api/risk-screen`, {
      method: "POST",
      headers: { Origin: CANDIDATE, "Content-Type": "application/json", "CF-Connecting-IP": "203.0.113.10" },
      body: "{}",
    }), {});
    assert.equal(invalid.status, 400);

    const cross = await handleRiskScreen(new Request(`${CANDIDATE}/api/risk-screen`, {
      method: "POST",
      headers: { Origin: "https://evil.example", "Content-Type": "application/json", "CF-Connecting-IP": "203.0.113.11" },
      body: JSON.stringify(valid),
    }), {});
    assert.equal(cross.status, 403);

    const fallback = await handleRiskScreen(new Request(`${CANDIDATE}/api/risk-screen`, {
      method: "POST",
      headers: { Origin: CANDIDATE, "Content-Type": "application/json", "CF-Connecting-IP": "203.0.113.12" },
      body: JSON.stringify(valid),
    }), {});
    assert.equal(fallback.status, 200);
    const fallbackBody = await fallback.json();
    assert.equal(fallbackBody.source, "rules");
    assert.equal(fallbackBody.emailQueued, false);
    assert.ok(fallbackBody.assessment.riskLevel);

    const calls = [];
    globalThis.fetch = async (url, init) => {
      calls.push({ url: String(url), body: JSON.parse(init.body) });
      if (String(url).includes("deepseek")) {
        return Response.json({
          choices: [{
            message: {
              content: JSON.stringify({
                riskLevel: "High",
                confidence: "Desk review",
                summary: "Verify before deposit.",
                keyRisks: ["Factory identity"],
                evidenceToRequest: ["Business license"],
                questionsForSupplier: ["Who owns the line?"],
                recommendedNextStep: "Verify before payment.",
              }),
            },
          }],
        });
      }
      return Response.json({ id: "test" });
    };
    const ai = await handleRiskScreen(new Request(`${CANDIDATE}/api/risk-screen`, {
      method: "POST",
      headers: { Origin: CANDIDATE, "Content-Type": "application/json", "CF-Connecting-IP": "203.0.113.13" },
      body: JSON.stringify(valid),
    }), {
      RESEND_API_KEY: "test-resend-key",
      DEEPSEEK_API_KEY: "test-deepseek-key",
      DEEPSEEK_MODEL: "test-model",
    });
    assert.equal(ai.status, 200);
    const aiBody = await ai.json();
    assert.equal(aiBody.source, "deepseek");
    assert.equal(aiBody.emailQueued, true);
    assert.deepEqual(calls.map((c) => new URL(c.url).hostname), ["api.deepseek.com", "api.resend.com"]);
    assert.equal(calls[0].body.model, "test-model");
    assert.deepEqual(calls[1].body.to, ["contact@sourcerating.com"]);
  } finally {
    globalThis.fetch = oldFetch;
    resetLimits();
  }
});

test("contact and risk-screen persist to D1 before Cloudflare native mail delivery", async () => {
  resetLimits();
  const db = new SqliteD1({ seed: false });
  db.raw.exec(read("../cloudflare/site-preview/migrations/0001_subscribers.sql"));
  db.raw.exec(read("../cloudflare/site-preview/migrations/0002_inquiries.sql"));

  let relayPayload = null;
  let rowAtSend = null;
  const mailer = {
    leadReport: async (payload) => {
      relayPayload = payload;
      rowAtSend = db.query("SELECT kind, email_status FROM inquiries ORDER BY rowid DESC LIMIT 1")[0] ?? null;
      return true;
    },
  };

  const contact = await handleContact(new Request(`${CANDIDATE}/api/contact`, {
    method: "POST",
    headers: { Origin: CANDIDATE, "Content-Type": "application/json", "CF-Connecting-IP": "203.0.113.21" },
    body: JSON.stringify({ name: "Smoke Buyer", email: "smoke@example.com", company: "Smoke Co", message: "Smoke message" }),
  }), { SUBSCRIBERS_DB: db, MAILER: mailer });
  assert.equal(contact.status, 200);
  assert.equal(relayPayload.kind, "contact");
  assert.match(relayPayload.subject, /Smoke Buyer/);
  assert.equal(rowAtSend?.kind, "contact");
  assert.equal(rowAtSend?.email_status, "pending", "row is stored before mail delivery");
  const contactRow = db.query("SELECT kind, email, email_status, email_provider, payload_json FROM inquiries WHERE kind = 'contact'")[0];
  assert.equal(contactRow.email, "smoke@example.com");
  assert.equal(contactRow.email_status, "sent");
  assert.equal(contactRow.email_provider, "cloudflare");
  assert.match(contactRow.payload_json, /Smoke message/);

  relayPayload = null;
  rowAtSend = null;
  const risk = await handleRiskScreen(new Request(`${CANDIDATE}/api/risk-screen`, {
    method: "POST",
    headers: { Origin: CANDIDATE, "Content-Type": "application/json", "CF-Connecting-IP": "203.0.113.22" },
    body: JSON.stringify({
      name: "Risk Buyer",
      email: "risk@example.com",
      supplier: "Example Factory",
      category: "Structural steel",
      stage: "Before deposit",
      concern: "Need to verify factory and certificate traceability before deposit",
      source: "test",
    }),
  }), { SUBSCRIBERS_DB: db, MAILER: mailer });
  assert.equal(risk.status, 200);
  const riskBody = await risk.json();
  assert.equal(riskBody.emailQueued, true);
  assert.equal(relayPayload.kind, "risk-screen");
  assert.equal(rowAtSend?.kind, "risk-screen");
  assert.equal(rowAtSend?.email_status, "pending");
  const riskRow = db.query("SELECT email_status, email_provider, payload_json FROM inquiries WHERE kind = 'risk-screen'")[0];
  assert.equal(riskRow.email_status, "sent");
  assert.equal(riskRow.email_provider, "cloudflare");
  assert.match(riskRow.payload_json, /"assessment"/);

  const failedDelivery = await handleContact(new Request(`${CANDIDATE}/api/contact`, {
    method: "POST",
    headers: { Origin: CANDIDATE, "Content-Type": "application/json", "CF-Connecting-IP": "203.0.113.23" },
    body: JSON.stringify({ name: "Failed Mail", email: "failed@example.com", company: "Smoke Co", message: "Stored despite mail failure" }),
  }), { SUBSCRIBERS_DB: db, MAILER: { leadReport: async () => false } });
  assert.equal(failedDelivery.status, 200, "stored lead is acknowledged even when mail fails");
  const failedRow = db.query("SELECT email_status, email_provider, email_error FROM inquiries WHERE email = 'failed@example.com'")[0];
  assert.equal(failedRow.email_status, "failed");
  assert.equal(failedRow.email_provider, "cloudflare");
  assert.equal(failedRow.email_error, "relay_failed");
});

test("Cloudflare native mail relay sends only to its fixed verified admin recipient", async () => {
  const sent = [];
  const env = {
    EMAIL: { send: async (message) => sent.push(message) },
    MAIL_FROM: "contact@newmeda.net",
    MAIL_ADMIN: "owner@example.test",
  };
  const ok = await sendLeadMail(env, {
    kind: "contact",
    subject: "Hello\r\nBcc: injected",
    text: "Lead body",
    replyTo: "Buyer <buyer@example.test>",
  });
  assert.equal(ok, true);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].to, "owner@example.test");
  assert.equal(sent[0].from, "contact@newmeda.net");
  assert.equal(sent[0].replyTo, undefined, "malformed reply-to is ignored");
  assert.doesNotMatch(sent[0].subject, /[\r\n]/);
  await sendLeadMail(env, { kind: "risk-screen", subject: "Reply", text: "Lead body", replyTo: "buyer@example.test" });
  assert.equal(sent[1].replyTo, "buyer@example.test");
  const noAdmin = await sendLeadMail({ EMAIL: env.EMAIL, MAIL_FROM: env.MAIL_FROM }, { kind: "contact", subject: "No admin", text: "Body" });
  assert.equal(noAdmin, false);
  assert.equal(sent.length, 2, "without MAIL_ADMIN nothing is sent");
  const providerFailed = await sendLeadMail({
    ...env,
    EMAIL: { send: async () => { throw Object.assign(new Error("no"), { code: "E_SENDER_DOMAIN_NOT_AVAILABLE" }); } },
  }, { kind: "contact", subject: "Failure", text: "Body" });
  assert.equal(providerFailed, false);
});

test("sr-home-prod domain lookup falls back internally when the Registrar token is absent", async () => {
  const oldFetch = globalThis.fetch;
  try {
    let seen = "";
    globalThis.fetch = async (url) => {
      seen = String(url);
      return Response.json(
        { configured: true, query: "acme", domains: [] },
        { status: 200, headers: { "Cache-Control": "public, max-age=300" } },
      );
    };
    const search = await prodSearchDomain({
      request: new Request(`${CANDIDATE}/api/domains/search?q=acme`),
      env: { CF_ACCOUNT_ID: "f8c293ca82fcf35e6edb9dedaf3b4f2c" },
    });
    assert.equal(search.status, 200);
    assert.equal(seen, "https://sr-studio-preview.pages.dev/api/domains/search?q=acme");
    assert.equal(search.headers.get("x-robots-tag"), "noindex, nofollow");
    assert.equal((await search.json()).configured, true);

    globalThis.fetch = async () => { throw new TypeError("down"); };
    const degraded = await prodCheckDomain({
      request: new Request(`${CANDIDATE}/api/domains/check?domains=example.com`),
      env: {},
    });
    assert.equal(degraded.status, 200);
    assert.deepEqual(await degraded.json(), { configured: false, domains: [] });

    const options = await prodSearchDomain({
      request: new Request(`${CANDIDATE}/api/domains/search?q=acme`, { method: "OPTIONS" }),
      env: {},
    });
    assert.equal(options.status, 405);
  } finally {
    globalThis.fetch = oldFetch;
  }
});

test("quote layout selector has complete 13-locale copy, Other fallback and compatible hashes", () => {
  assert.deepEqual(Object.keys(QUOTE_CHOICE_COPY).sort(), [...LOCALE_CODES].sort());
  for (const code of LOCALE_CODES) {
    const copy = QUOTE_CHOICE_COPY[code];
    for (const key of ["label", "other", "hint"]) {
      assert.ok(copy[key].trim().length >= 4, `${code}.${key}`);
      assert.doesNotMatch(copy[key], /\?|\uFFFD/, `${code}.${key} has no corrupted characters`);
    }
  }
  assert.equal(QUOTE_CHOICE_COPY.en.label, "Preferred layout / industry (optional)");
  assert.equal(QUOTE_CHOICE_COPY.en.other, "Other industry / Not sure yet");
  assert.equal(QUOTE_CHOICE_COPY.en.hint, "Works for any B2B industry — pick the closest style or choose Other.");
  assert.deepEqual(parseV2Hash(`#enquire-${OTHER_TEMPLATE}`, FEED_ORDER), { kind: "enquiry", slug: OTHER_TEMPLATE });
  assert.deepEqual(parseV2Hash(`#quote-${OTHER_TEMPLATE}`, FEED_ORDER), { kind: "enquiry", slug: OTHER_TEMPLATE, quote: true });

  const enquiry = read("../src/components/studio/v2/V2Enquiry.tsx");
  const requestForm = read("../src/components/studio/StudioRequestForm.tsx");
  for (const src of [enquiry, requestForm]) {
    assert.match(src, /quoteChoice\.label/);
    assert.match(src, /quoteChoice\.other/);
    assert.match(src, /quoteChoice\.hint/);
    assert.match(src, /OTHER_TEMPLATE/);
  }
  const nextIntake = read("../src/app/api/studio/intake/route.ts");
  const stagingWorker = read("../cloudflare/staging/src/index.ts");
  assert.match(nextIntake, /getTemplate\(clean\(fields\.template, 80\)\) \|\| getTemplate\("engineering-testing"\)/);
  assert.match(stagingWorker, /getTemplate\(input\.templateSlug \|\| ""\) \|\| getTemplate\("engineering-testing"\)/);
});

test("the sr-home-prod package contains all site APIs and production bindings without secret values", () => {
  assert.match(read("../cloudflare/site-prod/functions/api/contact.ts"), /handleContact/);
  assert.match(read("../cloudflare/site-prod/functions/api/risk-screen.ts"), /handleRiskScreen/);
  assert.match(read("../cloudflare/site-prod/functions/api/domains/search.ts"), /functions\/api\/domains\/search\.ts/);
  assert.match(read("../cloudflare/site-prod/functions/api/domains/check.ts"), /functions\/api\/domains\/check\.ts/);
  assert.match(read("../cloudflare/site-prod/functions/api/domains/search.ts"), /proxyDomainLookup/);
  assert.match(read("../cloudflare/site-prod/functions/api/domains/check.ts"), /proxyDomainLookup/);
  assert.match(read("../cloudflare/site-prod/functions/api/subscribe.ts"), /site-preview\/functions\/api\/subscribe\.ts/);
  assert.match(read("../cloudflare/site-prod/functions/api/unsubscribe.ts"), /site-preview\/functions\/api\/unsubscribe\.ts/);
  assert.match(read("../cloudflare/site-prod/functions/api/studio/_fail.ts"), /status: 503/);
  for (const file of ["intake.ts", "admin/jobs.ts", "admin/action.ts", "admin-file.ts", "preview-data.ts", "preview-action.ts", "preview-file.ts"]) {
    assert.match(read(`../cloudflare/site-prod/functions/api/studio/${file}`), /failClosed as onRequest/, file);
  }
  const wrangler = read("../cloudflare/site-prod/wrangler.toml");
  assert.match(wrangler, /name = "sr-home-prod"/);
  assert.match(wrangler, /binding = "SUBSCRIBERS_DB"/);
  assert.match(wrangler, /database_name = "sr-home-prod-subscribers"/);
  assert.match(wrangler, /database_id = "7669cb4c-13d0-4b2e-b97c-0732fa91a5a9"/);
  assert.match(wrangler, /SITE_ORIGIN = "https:\/\/www\.sourcerating\.com"/);
  assert.match(wrangler, /binding = "MAILER"/);
  assert.match(wrangler, /service = "sr-mail-relay"/);
  assert.doesNotMatch(wrangler, /^\s*(RESEND_API_KEY|DEEPSEEK_API_KEY|CF_REGISTRAR_READ_TOKEN)\s*=/m);
  assert.match(read("../cloudflare/site-preview/migrations/0002_inquiries.sql"), /CREATE TABLE IF NOT EXISTS inquiries/);
  const mailRelayConfig = read("../cloudflare/mail-relay/wrangler.toml");
  assert.match(mailRelayConfig, /allowed_sender_addresses = \["contact@newmeda\.net"\]/);
  assert.match(mailRelayConfig, /MAIL_FROM = "contact@newmeda\.net"/);
  const deployProd = read("../scripts/site/deploy-prod.mjs");
  assert.match(deployProd, /"src\/lib\/inquiry-store\.ts"/);
  assert.match(deployProd, /"src\/lib\/mail-delivery\.ts"/);
  assert.match(read("../scripts/site/deploy-prod.mjs"), /PROJECT = "sr-home-prod"/);
  assert.match(read("../package.json"), /prod:site:build/);
  assert.match(read("../package.json"), /prod:site:deploy/);
});

test("official social channels are assembled from identifiers and wired to Organization sameAs and footers", async () => {
  const { siteConfig } = await import("../src/data/site-config.ts");
  assert.equal(siteConfig.social.linkedin_company, "sourcerating");
  assert.equal(siteConfig.social.youtube_handle, "@sourcerating");
  const expected = [
    ["linkedin", "LinkedIn", `https://www.linkedin.com/company/${siteConfig.social.linkedin_company}/`],
    ["youtube", "YouTube", `https://www.youtube.com/${siteConfig.social.youtube_handle}`],
  ];
  assert.deepEqual(
    siteConfig.social.official.map((item) => [item.id, item.label, item.href]),
    expected,
  );
  for (const item of siteConfig.social.official) {
    assert.equal(new URL(item.href).search, "", `${item.id} URL must not include tracking parameters`);
  }
  const configSrc = read("../src/data/site-config.ts");
  assert.doesNotMatch(configSrc, /https:\/\/www\.linkedin\.com\/company\//);
  assert.doesNotMatch(configSrc, /https:\/\/www\.youtube\.com\//);
  assert.match(read("../src/lib/metadata.ts"), /sameAs:\s*siteConfig\.social\.official\.map\(\(item\)\s*=>\s*item\.href\)/);
  assert.match(read("../src/lib/metadata.ts"), /"@type":\s*"Person"[\s\S]*sameAs:\s*\[siteConfig\.social\.linkedin\]/);
  for (const file of [
    "../src/components/insight/InsightFooter.tsx",
    "../src/components/layout/Footer.tsx",
    "../src/app/blog/[slug]/page.tsx",
  ]) {
    const src = read(file);
    assert.match(src, /siteConfig\.social\.official\.map/);
    assert.match(src, /target="_blank"/);
    assert.match(src, /rel="noopener noreferrer"/);
    assert.doesNotMatch(src, /https:\/\/www\.linkedin\.com\/company\//);
    assert.doesNotMatch(src, /https:\/\/www\.youtube\.com\//);
  }
  const articlePageSrc = read("../src/app/blog/[slug]/page.tsx");
  const footerSlotIndex = articlePageSrc.indexOf("{footerSlot ? <InsightCtaSlot {...footerSlot} /> : null}");
  const followIndex = articlePageSrc.indexOf('className="ins-follow"');
  const authorIndex = articlePageSrc.indexOf('<aside className="ins-author">');
  assert.ok(footerSlotIndex > -1 && followIndex > footerSlotIndex && authorIndex > followIndex, "article official channels row must follow footer CTA before author box");
});
