#!/usr/bin/env node
// Deploy the whole-site static export to a branch alias of its own Pages
// project: https://<branch>.sr-home-preview.pages.dev
//
// The project holds nothing but these previews, so no upload from here can
// replace the Studio review URL or a production domain, whatever its settings
// are. It was created once with:
//   wrangler pages project create sr-home-preview --production-branch production-unused
// No DNS, custom domain, secret or project setting is touched.
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { auditPreviewIsolation } from "../studio/preview-isolation.mjs";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const outDir = join(repoRoot, "cloudflare", "site-preview", "out");
const PROJECT = "sr-home-preview";

function fail(message) {
  console.error(`deploy-preview: ${message}`);
  process.exit(1);
}
const arg = (name) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : undefined;
};

const branch = arg("branch") || "sr-home-v1";
if (!/^sr-home-[a-z0-9-]{1,20}$/.test(branch)) fail(`refusing branch "${branch}": only sr-home-* preview aliases are allowed`);

const sha = execFileSync("git", ["rev-parse", "HEAD"], { cwd: repoRoot, encoding: "utf8" }).trim();
const metaPath = join(outDir, "build-meta.json");
if (!existsSync(metaPath)) fail("no build found; run npm run site:build first");
const meta = JSON.parse(readFileSync(metaPath, "utf8"));
if (!meta.site) fail("assets are not a --site build");
if (meta.buildSha !== sha) fail(`assets were built from ${meta.buildSha}, but HEAD is ${sha}; rebuild`);
if (meta.dirty) fail("assets were built from a dirty working tree; rebuild from a clean commit");

// Upload a private snapshot: the Functions come from the built commit, not from
// a checkout that can change while this runs.
const stage = mkdtempSync(join(tmpdir(), "sr-site-preview-"));
process.on("exit", () => rmSync(stage, { recursive: true, force: true }));
const git = (args) => execFileSync("git", args, { cwd: repoRoot, encoding: "utf8" });
const sources = ["cloudflare/site-preview/functions", "cloudflare/site-preview/wrangler.toml", "functions", "src/lib/studio"];
for (const file of git(["ls-tree", "-r", "--name-only", "-z", sha, "--", ...sources]).split("\0").filter(Boolean)) {
  mkdirSync(dirname(join(stage, file)), { recursive: true });
  writeFileSync(join(stage, file), git(["show", `${sha}:${file}`]), "utf8");
}
const siteDir = join(stage, "cloudflare", "site-preview");
cpSync(outDir, join(siteDir, "out"), { recursive: true });
const problems = auditPreviewIsolation(join(siteDir, "out"), { v2Only: true });
if (problems.length) fail(`assets are not isolated from search engines:\n  - ${problems.join("\n  - ")}`);

// Wrangler picks up functions/ from its working directory, hence cwd = siteDir.
// CI=1 stops it from offering to create a project.
const wrangler = join(repoRoot, "node_modules", "wrangler", "bin", "wrangler.js");
const recordPath = join(stage, "wrangler-output.ndjson");
const deploy = spawnSync(process.execPath, [
  wrangler, "pages", "deploy", "out",
  "--project-name", PROJECT,
  "--branch", branch,
  "--commit-hash", sha,
  "--commit-message", `Site preview ${sha.slice(0, 7)}`,
], { cwd: siteDir, stdio: "inherit", env: { ...process.env, WRANGLER_HIDE_BANNER: "true", CI: "1", WRANGLER_OUTPUT_FILE_PATH: recordPath } });
if (deploy.status !== 0) fail("wrangler pages deploy failed");

// Wrangler's own record of this upload, not the newest matching list entry.
const record = readFileSync(recordPath, "utf8").split("\n").filter(Boolean).map((line) => JSON.parse(line))
  .find((entry) => entry.type === "pages-deploy-detailed");
if (record?.pages_project !== PROJECT || record.environment !== "preview") {
  fail(`unexpected deployment record: project ${record?.pages_project}, environment ${record?.environment}`);
}
const url = `https://${branch}.${PROJECT}.pages.dev`;
if (record.alias !== url) fail(`the deployment's alias is ${record.alias}, expected ${url}`);
console.log(`deploy-preview: deployment ${record.deployment_id} ${record.url}`);

async function get(path) {
  let last = "";
  for (let i = 0; i < 12; i++) {
    try {
      const res = await fetch(`${url}${path}`, { cache: "no-store", redirect: "manual" });
      if (res.status < 500 && res.status !== 404) return res;
      last = `status ${res.status}`;
    } catch (error) {
      last = error.message;
    }
    await new Promise((r) => setTimeout(r, 5000));
  }
  return fail(`${url}${path}: ${last}`);
}
const live = await (await get("/build-meta.json")).json();
if (live.buildSha !== sha) fail(`${url} serves ${live.buildSha}, expected ${sha}`);
for (const path of ["/", "/blog", "/studio/en/v2", "/api/domains/search?q=acme", "/api/domains/check?domains=example.com"]) {
  const res = await get(path);
  if (res.status !== 200) fail(`${path} returned ${res.status}`);
  if (!/noindex/i.test(res.headers.get("x-robots-tag") || "")) fail(`${path} has no X-Robots-Tag: noindex`);
  if (path.startsWith("/api/")) {
    // An unconfigured lookup also answers 200, with configured: false.
    const body = await res.json();
    if (body.configured !== true || !Array.isArray(body.domains)) fail(`${path}: domain lookup is not configured`);
  }
  console.log(`deploy-preview: 200 noindex ${url}${path}`);
}
// The subscribe Function is deployed and its tables exist (a GET answers 405
// only then, and 503 otherwise; nothing is written).
const form = await get("/api/subscribe");
if (form.status !== 405 || !/noindex/i.test(form.headers.get("x-robots-tag") || "")) fail(`/api/subscribe returned ${form.status}, expected 405 noindex`);
const old = await get("/?q=calibrated");
if (old.status !== 307 || !(old.headers.get("location") || "").endsWith("/blog?q=calibrated")) fail("/?q= does not redirect to /blog");
console.log(`deploy-preview: verified ${url}`);
