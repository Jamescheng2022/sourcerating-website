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
  "src/lib/inquiry-store.ts",
  "src/lib/mail-delivery.ts",
  "src/lib/form-guard-core.ts",
  "src/lib/tender-buckets.ts",
  "src/lib/tenders.ts",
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
      return await fetch(`${URL}${path}`, { cache: "no-store", redirect: "manual", ...init });
    } catch (error) {
      last = error.message;
    }
    await new Promise((resolve) => setTimeout(resolve, 5000));
  }
  return fail(`${URL}${path}: ${last}`);
}

let live = null;
for (let attempt = 0; attempt < 12; attempt++) {
  const res = await get("/build-meta.json");
  if (res.status === 200) live = await res.json().catch(() => null);
  if (live?.buildSha === sha) break;
  await new Promise((resolve) => setTimeout(resolve, 5000));
}
if (live?.buildSha !== sha) fail(`${URL} serves ${live?.buildSha}, expected ${sha}`);

async function waitStatus(path, expected, init = {}) {
  let last = "";
  for (let attempt = 0; attempt < 12; attempt++) {
    const res = await get(path, init);
    if (res.status === expected) return res;
    last = `status ${res.status}`;
    await new Promise((resolve) => setTimeout(resolve, 5000));
  }
  return fail(`${URL}${path}: expected ${expected}, got ${last}`);
}

for (const path of ["/", "/blog", "/studio/en/v2", "/studio/en/v2/sample/trading"]) {
  let verified = false;
  for (let attempt = 0; attempt < 12 && !verified; attempt++) {
    const res = await get(path);
    if (res.status === 200) {
      const html = await res.text();
      const noindex = /noindex/i.test(res.headers.get("x-robots-tag") || "");
      const htmlOk = path === "/studio/en/v2/sample/trading"
        ? /content="noindex, nofollow"/.test(html)
        : /content="index, follow"/.test(html) && (path !== "/" || html.includes('class="ins-home"'));
      if (noindex && htmlOk) {
        verified = true;
        console.log(`deploy-prod: 200 candidate-noindex ${URL}${path}`);
        break;
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 5000));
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

const subscribeGet = await waitStatus("/api/subscribe", 405);
if (!/noindex/i.test(subscribeGet.headers.get("x-robots-tag") || "")) fail("/api/subscribe must carry noindex");

await waitStatus("/api/subscribe", 400, {
  method: "POST",
  headers: { Origin: "https://www.sourcerating.com", "Content-Type": "application/json" },
  body: JSON.stringify({ email: "not-an-email", path: "/blog" }),
});

for (const path of ["/api/domains/search?q=acme", "/api/domains/check?domains=example.com"]) {
  const res = await waitStatus(path, 200);
  if (!/noindex/i.test(res.headers.get("x-robots-tag") || "")) fail(`${path} must carry noindex`);
  const body = await res.json();
  if (typeof body.configured !== "boolean" || !Array.isArray(body.domains)) fail(`${path} response contract changed`);
}

await waitStatus("/api/contact", 400, {
  method: "POST",
  headers: { Origin: URL, "Content-Type": "application/json" },
  body: "{}",
});

await waitStatus("/api/risk-screen", 400, {
  method: "POST",
  headers: { Origin: URL, "Content-Type": "application/json" },
  body: "{}",
});

await waitStatus("/api/studio/intake", 503, {
  method: "POST",
  headers: { Origin: URL, "Content-Type": "application/json" },
  body: "{}",
});

console.log(`deploy-prod: verified ${URL}`);
