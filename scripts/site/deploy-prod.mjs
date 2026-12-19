#!/usr/bin/env node
// Deploy the production static export and functions to the isolated
// Cloudflare Pages project `sr-home-prod`. No custom domain or DNS is attached.
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const outDir = join(repoRoot, "cloudflare", "site-prod", "out");
const PROJECT = "sr-home-prod";
const URL = `https://${PROJECT}.pages.dev`;

function fail(message) {
  console.error(`deploy-prod: ${message}`);
  process.exit(1);
}

const sha = execFileSync("git", ["rev-parse", "HEAD"], { cwd: repoRoot, encoding: "utf8" }).trim();
const metaPath = join(outDir, "build-meta.json");
if (!existsSync(metaPath)) fail("no production build found; run npm run prod:site:build first");
const meta = JSON.parse(readFileSync(metaPath, "utf8"));
if (!meta.production || !meta.site) fail("assets are not a production site build");
if (meta.buildSha !== sha) fail(`assets were built from ${meta.buildSha}, but HEAD is ${sha}; rebuild`);
if (meta.dirty) fail("assets were built from a dirty working tree; rebuild from the clean commit");

const branch = process.argv.includes("--branch") ? process.argv[process.argv.indexOf("--branch") + 1] : "production";
if (branch !== "production") fail("sr-home-prod deploy requires --branch production");

const stage = mkdtempSync(join(tmpdir(), "sr-site-prod-"));
process.on("exit", () => rmSync(stage, { recursive: true, force: true }));
const git = (args) => execFileSync("git", args, { cwd: repoRoot, encoding: "utf8" });
const sources = [
  "cloudflare/site-prod/functions",
  "cloudflare/site-prod/wrangler.toml",
  "cloudflare/site-preview/functions/api",
  "cloudflare/site-preview/migrations",
  "functions/api/domains",
  "functions/studio-video",
  "src/lib/contact-handler.ts",
  "src/lib/risk-screen-handler.ts",
  "src/lib/form-guard-core.ts",
  "src/lib/studio/byte-range.ts",
  "src/lib/studio/cart.ts",
];
for (const file of git(["ls-tree", "-r", "--name-only", "-z", sha, "--", ...sources]).split("\0").filter(Boolean)) {
  mkdirSync(dirname(join(stage, file)), { recursive: true });
  writeFileSync(join(stage, file), git(["show", `${sha}:${file}`]), "utf8");
}
const siteDir = join(stage, "cloudflare", "site-prod");
cpSync(outDir, join(siteDir, "out"), { recursive: true });

const wrangler = join(repoRoot, "node_modules", "wrangler", "bin", "wrangler.js");
const recordPath = join(stage, "wrangler-output.ndjson");
const deploy = spawnSync(process.execPath, [
  wrangler, "pages", "deploy", "out",
  "--project-name", PROJECT,
  "--branch", branch,
  "--commit-hash", sha,
  "--commit-message", `Production candidate ${sha.slice(0, 7)}`,
], {
  cwd: siteDir,
  stdio: "inherit",
  env: { ...process.env, WRANGLER_HIDE_BANNER: "true", CI: "1", WRANGLER_OUTPUT_FILE_PATH: recordPath },
});
if (deploy.status !== 0) fail("wrangler pages deploy failed");

const record = readFileSync(recordPath, "utf8").split("\n").filter(Boolean).map((line) => JSON.parse(line))
  .find((entry) => entry.type === "pages-deploy-detailed");
if (record?.pages_project !== PROJECT) fail(`unexpected deployment record: project ${record?.pages_project}`);
console.log(`deploy-prod: deployment ${record.deployment_id} ${record.url}`);

async function get(path, init = {}) {
  let last = "";
  for (let i = 0; i < 12; i++) {
    try {
      const res = await fetch(`${URL}${path}`, { cache: "no-store", redirect: "manual", ...init });
      if (res.status < 500 && res.status !== 404) return res;
      last = `status ${res.status}`;
    } catch (error) {
      last = error.message;
    }
    await new Promise((resolve) => setTimeout(resolve, 5000));
  }
  return fail(`${URL}${path}: ${last}`);
}

const live = await (await get("/build-meta.json")).json();
if (live.buildSha !== sha) fail(`${URL} serves ${live.buildSha}, expected ${sha}`);

for (const path of ["/", "/blog", "/studio/en/v2", "/studio/en/v2/sample/trading"]) {
  let verified = false;
  for (let attempt = 0; attempt < 12 && !verified; attempt++) {
    const res = await get(path);
    if (res.status !== 200) fail(`${path} returned ${res.status}`);
    const html = await res.text();
    const noindex = /noindex/i.test(res.headers.get("x-robots-tag") || "");
    const htmlOk = path === "/studio/en/v2/sample/trading"
      ? /content="noindex, nofollow"/.test(html)
      : /content="index, follow"/.test(html);
    if (noindex && htmlOk) {
      verified = true;
      console.log(`deploy-prod: 200 candidate-noindex ${URL}${path}`);
      break;
    }
    if (!noindex) await new Promise((resolve) => setTimeout(resolve, 5000));
  }
  if (!verified) fail(`${path} candidate host must add noindex`);
}

let robots = "";
for (let attempt = 0; attempt < 12; attempt++) {
  robots = await (await get("/robots.txt")).text();
  if (/^Disallow:\s*\/\s*$/m.test(robots)) break;
  await new Promise((resolve) => setTimeout(resolve, 5000));
}
if (!/^Disallow:\s*\/\s*$/m.test(robots)) fail("candidate host robots.txt must disallow crawling");

const subscribeGet = await get("/api/subscribe");
if (subscribeGet.status !== 405) fail(`/api/subscribe GET returned ${subscribeGet.status}, expected 405`);
if (!/noindex/i.test(subscribeGet.headers.get("x-robots-tag") || "")) fail("/api/subscribe must carry noindex");

const badSubscribe = await get("/api/subscribe", {
  method: "POST",
  headers: { Origin: "https://www.sourcerating.com", "Content-Type": "application/json" },
  body: JSON.stringify({ email: "not-an-email", path: "/blog" }),
});
if (badSubscribe.status !== 400) fail(`/api/subscribe invalid email returned ${badSubscribe.status}, expected 400`);

for (const path of ["/api/domains/search?q=acme", "/api/domains/check?domains=example.com"]) {
  const res = await get(path);
  if (res.status !== 200) fail(`${path} returned ${res.status}`);
  if (!/noindex/i.test(res.headers.get("x-robots-tag") || "")) fail(`${path} must carry noindex`);
  const body = await res.json();
  if (typeof body.configured !== "boolean" || !Array.isArray(body.domains)) fail(`${path} response contract changed`);
}

const badContact = await get("/api/contact", {
  method: "POST",
  headers: { Origin: URL, "Content-Type": "application/json" },
  body: "{}",
});
if (badContact.status !== 400) fail(`/api/contact validation returned ${badContact.status}, expected 400`);

const badRisk = await get("/api/risk-screen", {
  method: "POST",
  headers: { Origin: URL, "Content-Type": "application/json" },
  body: "{}",
});
if (badRisk.status !== 400) fail(`/api/risk-screen validation returned ${badRisk.status}, expected 400`);

const studio = await get("/api/studio/intake", {
  method: "POST",
  headers: { Origin: URL, "Content-Type": "application/json" },
  body: "{}",
});
if (studio.status !== 503) fail(`/api/studio/intake returned ${studio.status}, expected fail-closed 503`);

console.log(`deploy-prod: verified ${URL}`);
