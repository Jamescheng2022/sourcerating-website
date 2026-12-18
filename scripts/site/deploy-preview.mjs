#!/usr/bin/env node
// Deploy the whole-site static export to a branch alias of the isolated
// `sr-studio-preview` Pages project: https://<branch>.sr-studio-preview.pages.dev
//
// That project's production branch is `preview` (the Studio review URL). This
// script only accepts `sr-home-*` branches. Wrangler cannot show the project's
// production-branch setting without the API token, so the script checks the
// deployment history before the upload and the new deployment's environment
// after it. No DNS, custom domain, secret or project setting is touched.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { auditPreviewIsolation } from "../studio/preview-isolation.mjs";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const siteDir = join(repoRoot, "cloudflare", "site-preview");
const outDir = join(siteDir, "out");
const PROJECT = "sr-studio-preview";
const STUDIO_URL = `https://${PROJECT}.pages.dev`;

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
// Wrangler bundles functions/ from the checkout at upload time, not from the build.
if (execFileSync("git", ["status", "--porcelain"], { cwd: repoRoot, encoding: "utf8" }).trim()) {
  fail("working tree changed since the build; commit or remove the changes and rebuild");
}
const problems = auditPreviewIsolation(outDir, { v2Only: true });
if (problems.length) fail(`assets are not isolated from search engines:\n  - ${problems.join("\n  - ")}`);

// The Studio review URL must be the same before and after.
const studioBuild = async () => (await (await fetch(`${STUDIO_URL}/build-meta.json?v=${Date.now()}`, { cache: "no-store" })).json()).buildSha;
const studioBefore = await studioBuild();

// Wrangler picks up functions/ from its working directory, hence cwd = siteDir.
// CI=1 stops it from offering to create a project.
const wrangler = join(repoRoot, "node_modules", "wrangler", "bin", "wrangler.js");
const wranglerEnv = { ...process.env, WRANGLER_HIDE_BANNER: "true", CI: "1" };
/** Newest first. */
function deployments() {
  const out = execFileSync(process.execPath, [wrangler, "pages", "deployment", "list", "--project-name", PROJECT, "--json"], { cwd: siteDir, encoding: "utf8", env: wranglerEnv });
  return JSON.parse(out);
}
const production = deployments().find((d) => d.Environment === "Production");
if (production?.Branch !== "preview") {
  fail(`the latest production deployment of ${PROJECT} is from "${production?.Branch}", not "preview"; check the project's production branch`);
}
const deploy = spawnSync(process.execPath, [
  wrangler, "pages", "deploy", "out",
  "--project-name", PROJECT,
  "--branch", branch,
  "--commit-hash", sha,
  "--commit-message", `Site preview ${sha.slice(0, 7)}`,
], { cwd: siteDir, stdio: "inherit", env: wranglerEnv });
if (deploy.status !== 0) fail("wrangler pages deploy failed");
const mine = deployments().find((d) => d.Branch === branch && sha.startsWith(d.Source));
if (mine?.Environment !== "Preview") {
  fail(`the upload is not listed as a Preview deployment (${mine?.Environment ?? "not found"}); check ${STUDIO_URL} now`);
}

const url = `https://${branch}.${PROJECT}.pages.dev`;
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
const old = await get("/?q=calibrated");
if (old.status !== 307 || !(old.headers.get("location") || "").endsWith("/blog?q=calibrated")) fail("/?q= does not redirect to /blog");
if ((await studioBuild()) !== studioBefore) fail(`the Studio review URL changed during this run; check ${STUDIO_URL} (another deploy?)`);
console.log(`deploy-preview: verified ${url} (Studio review URL still ${studioBefore.slice(0, 7)})`);
