#!/usr/bin/env node
// Deploy the public launch candidate to the isolated Pages project.
//
// This is not a production publish: the project is the existing, isolated
// `sr-studio-preview` Pages project, every Studio route stays noindex until the
// owner approves, and no DNS or main-site resource is touched. The script
// refuses assets that were not built from the current clean commit or that were
// built with the staging intake form.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { LEGACY_STUB_MARKER, auditPreviewIsolation, isPlaceholderBody } from "./preview-isolation.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "..", "..");
const outDir = join(repoRoot, "cloudflare", "staging", "out");
const metaPath = join(outDir, "build-meta.json");
const PROJECT = "sr-studio-preview";
const EMAIL = "contact@sourcerating.com";

function arg(name) {
  const idx = process.argv.indexOf(`--${name}`);
  return idx > -1 ? process.argv[idx + 1] : undefined;
}

function fail(message) {
  console.error(`deploy-pages: ${message}`);
  process.exit(1);
}

function git(args) {
  return execFileSync("git", args, { cwd: repoRoot, encoding: "utf8" }).trim();
}

const dryRun = process.argv.includes("--dry-run");
const headSha = git(["rev-parse", "HEAD"]);
const sha = (arg("sha") || headSha).toLowerCase();
if (!/^[0-9a-f]{40}$/.test(sha)) fail(`not a full git SHA: ${sha}`);

if (!existsSync(metaPath)) fail("cloudflare/staging/out/build-meta.json is missing; run build-worker.mjs --manual-intake first");
const meta = JSON.parse(readFileSync(metaPath, "utf8"));
if (meta.buildSha !== sha) fail(`assets were built from ${meta.buildSha}, but HEAD is ${sha}; rebuild before deploying`);
if (meta.dirty) fail("assets were built from a dirty working tree; rebuild from a clean commit");
if (!meta.manualIntake) fail("assets contain the staging intake form; rebuild with npm run studio:build:launch");
if (!meta.v2Only) fail("assets still serve the classic Studio pages; rebuild with npm run studio:build:launch (v2-only preview)");

const isolationProblems = auditPreviewIsolation(outDir, { v2Only: true });
if (isolationProblems.length) fail(`assets are not isolated from search engines:\n  - ${isolationProblems.join("\n  - ")}\nRebuild with npm run studio:build:launch`);

// The preview serves the v2 experience only: the enquiry is a view of the v2 page,
// and every classic route is a hand-over stub (audited by auditPreviewIsolation).
const v2Html = readFileSync(join(outDir, "studio", "en", "v2.html"), "utf8");
if (!v2Html.includes(`mailto:${EMAIL}`)) fail("launch assets do not contain the verified contact email in the v2 enquiry view");
if (v2Html.includes('name="products"')) fail("launch assets still contain the intake form");
for (const banned of ["an-thai.com", "newmeda", "NEWMEDA", "29746274", "anthai-desktop", "newmeda-desktop"]) {
  if (v2Html.toLowerCase().includes(banned.toLowerCase())) fail(`launch assets still contain removed Studio content: ${banned}`);
}
for (const stub of ["en.html", join("en", "request.html"), join("en", "privacy.html"), join("en", "credits.html"), join("en", "demo", "trading.html")]) {
  if (!readFileSync(join(outDir, "studio", stub), "utf8").includes(LEGACY_STUB_MARKER)) fail(`studio/${stub} is a classic page, not the v2 hand-over stub`);
}

// The Pages project's production branch is `preview`, so deploying with the
// same branch updates the one stable URL the owner reviews
// (https://sr-studio-preview.pages.dev). Any other branch would only create a
// hashed deployment URL that changes on every upload.
const branch = arg("branch") || "preview";
// Run Wrangler's own entry point with the current Node binary. Going through
// `npm exec` needs a Windows shell, and shell:true concatenates the arguments
// without escaping, so the commit message's spaces split into extra
// positionals and Wrangler answers with its help text instead of deploying.
const wranglerCli = join(repoRoot, "node_modules", "wrangler", "bin", "wrangler.js");
const deployArgs = [
  wranglerCli, "pages", "deploy", "cloudflare/staging/out",
  "--project-name", PROJECT,
  "--branch", branch,
  "--commit-hash", sha,
  "--commit-message", `Studio launch candidate ${sha.slice(0, 7)}`,
];

console.log(`deploy-pages: ${PROJECT} <- ${sha} (${meta.builtAt})${dryRun ? " [dry run]" : ""}`);
console.log(`deploy-pages: wrangler ${deployArgs.slice(1).join(" ")}`);
if (dryRun) process.exit(0);

const deploy = spawnSync(process.execPath, deployArgs, {
  cwd: repoRoot,
  stdio: "inherit",
  env: { ...process.env, WRANGLER_HIDE_BANNER: "true" },
});
if (deploy.status !== 0) fail("wrangler pages deploy failed");

const url = (arg("url") || `https://${PROJECT}.pages.dev`).replace(/\/$/, "");
// The independent v2 experience is the preview: it must be reachable, noindex and
// the real deck (not a 404 shell), with the enquiry as an email view.
const v2 = await fetch(`${url}/studio/en/v2`, { headers: { "cache-control": "no-store" } });
if (!v2.ok) fail(`deployed v2 experience returned ${v2.status} at ${url}/studio/en/v2`);
const v2Live = await v2.text();
if (!/name="robots"[^>]*noindex/i.test(v2Live)) fail("deployed v2 experience is not noindex");
if (!v2Live.includes("v2-deck") || !v2Live.includes("v2-bar")) fail("deployed v2 experience is missing the deck or the bottom bar");
if (!v2Live.includes(`mailto:${EMAIL}`)) fail("deployed v2 experience has no email CTA");
if (v2Live.includes('name="products"')) fail("deployed v2 experience still contains the intake form");

// The full sample is a v2 sub-page, and the classic routes hand over to v2.
const sample = await fetch(`${url}/studio/en/v2/sample/trading`, { headers: { "cache-control": "no-store" } });
if (!sample.ok) fail(`deployed v2 sample returned ${sample.status} at ${url}/studio/en/v2/sample/trading`);
const sampleHtml = await sample.text();
if (!/name="robots"[^>]*noindex/i.test(sampleHtml)) fail("deployed v2 sample is not noindex");
if (!sampleHtml.includes("/studio/en/v2")) fail("deployed v2 sample has no way back to v2");
for (const legacy of ["/studio/en", "/studio/en/request", "/studio/en/privacy", "/studio/en/credits", "/studio/en/demo/trading"]) {
  const res = await fetch(`${url}${legacy}`, { headers: { "cache-control": "no-store" } });
  if (!res.ok) fail(`deployed classic route returned ${res.status} at ${url}${legacy}`);
  const body = await res.text();
  if (!body.includes(LEGACY_STUB_MARKER)) fail(`${url}${legacy} still serves a classic page instead of the v2 hand-over`);
  if (!/name="robots"[^>]*noindex/i.test(body)) fail(`${url}${legacy} is not noindex`);
}

// Live isolation checks. The stable *.pages.dev host sits behind Cloudflare's
// edge cache, which can keep serving files of the previous deployment (even
// removed ones such as sitemap.xml) for a while. So: robots.txt and the header
// must converge on the stable host (polled), while "production-only files are
// gone" is asserted on the branch alias, which always reflects this upload, and
// only warned about on the stable host.
const noStore = { headers: { "cache-control": "no-store" } };
async function poll(label, check, tries = 18, delayMs = 5000) {
  let last = "";
  for (let i = 0; i < tries; i++) {
    last = await check();
    if (!last) return;
    await new Promise((r) => setTimeout(r, delayMs));
  }
  fail(`${label}: ${last}`);
}
await poll("deployed robots.txt", async () => {
  const res = await fetch(`${url}/robots.txt?v=${Date.now()}`, noStore);
  return res.ok && /^Disallow:\s*\/\s*$/m.test(await res.text()) ? "" : "does not disallow everything";
});
await poll("deployed page header", async () => {
  const res = await fetch(`${url}/studio/en/v2?v=${Date.now()}`, noStore);
  return /noindex/i.test(res.headers.get("x-robots-tag") || "") ? "" : "no X-Robots-Tag: noindex header";
});
const branchUrl = `https://${branch}.${PROJECT}.pages.dev`;
for (const path of ["/sitemap.xml", "/ads.txt", "/llms.txt"]) {
  for (const [host, strict] of [[branchUrl, true], [url, false]]) {
    // No cache-busting query here: the point is what a crawler requesting the
    // plain URL gets from the edge. The new deployment keeps an empty
    // placeholder at each path, so anything with production content is stale.
    const res = await fetch(`${host}${path}`, noStore);
    const served = res.ok && !/text\/html/i.test(res.headers.get("content-type") || "");
    if (!served) continue;
    if (isPlaceholderBody(path.slice(1), await res.text())) continue;
    if (strict) fail(`${host}${path} still serves production content from the new deployment`);
    console.warn(`deploy-pages: WARNING ${host}${path} is still served from Cloudflare's edge cache of an older deployment (X-Robots-Tag noindex applies; the new deployment only holds an empty placeholder)`);
  }
}
console.log("deploy-pages: verified launch candidate");
console.log(`deploy-pages: preview entry -> ${url}/studio/en/v2 (the classic routes hand over to it)`);
console.log(`deploy-pages: full sample -> ${url}/studio/en/v2/sample/trading`);
console.log(`deploy-pages: pricing -> ${url}/studio/en/v2#pricing`);
console.log(`deploy-pages: enquiry -> ${url}/studio/en/v2#enquire`);
console.log("deploy-pages: rollback -> redeploy the previous Pages build from the Cloudflare dashboard");
