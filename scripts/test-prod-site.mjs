// Production Cloudflare candidate contracts: host-aware indexing middleware,
// form/risk handlers shared with Next, and the production Pages package.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { onRequest as prodMiddleware } from "../cloudflare/site-prod/functions/_middleware.ts";
import { handleContact } from "../src/lib/contact-handler.ts";
import { handleRiskScreen } from "../src/lib/risk-screen-handler.ts";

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

  for (const path of ["/blog", "/blog?topic=All", "/blog?page=2"]) {
    assert.equal((await middlewareCall(`${PROD}${path}`)).headers.get("x-robots-tag"), null, path);
  }
  for (const path of ["/blog?q=calibrated", "/blog?topic=Markets", "/blog?q=calibrated&topic=Markets"]) {
    assert.equal((await middlewareCall(`${PROD}${path}`)).headers.get("x-robots-tag"), "noindex, follow", path);
  }

  const redirect = await middlewareCall(`${PROD}/?q=calibrated`, { redirect: "manual" });
  assert.equal(redirect.status, 307);
  assert.equal(redirect.headers.get("location"), `${PROD}/blog?q=calibrated`);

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

test("the sr-home-prod package contains all site APIs and production bindings without secret values", () => {
  assert.match(read("../cloudflare/site-prod/functions/api/contact.ts"), /handleContact/);
  assert.match(read("../cloudflare/site-prod/functions/api/risk-screen.ts"), /handleRiskScreen/);
  assert.match(read("../cloudflare/site-prod/functions/api/domains/search.ts"), /functions\/api\/domains\/search\.ts/);
  assert.match(read("../cloudflare/site-prod/functions/api/domains/check.ts"), /functions\/api\/domains\/check\.ts/);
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
  assert.doesNotMatch(wrangler, /^\s*(RESEND_API_KEY|DEEPSEEK_API_KEY|CF_REGISTRAR_READ_TOKEN)\s*=/m);
  assert.match(read("../scripts/site/deploy-prod.mjs"), /PROJECT = "sr-home-prod"/);
  assert.match(read("../package.json"), /prod:site:build/);
  assert.match(read("../package.json"), /prod:site:deploy/);
});
