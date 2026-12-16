#!/usr/bin/env node
// Deploy the Studio staging Worker and verify the deployment identity.
//
// Safety rules enforced here:
//  - the assets must have been built from the current commit
//    (cloudflare/staging/out/build-meta.json must match git HEAD);
//  - the build SHA is passed to the Worker as STUDIO_BUILD_SHA so
//    /api/studio/version can be checked;
//  - the Worker is `sr-studio-staging` only: the config name is verified and
//    any production-looking target aborts;
//  - inbound mail ingestion stays disabled unless explicitly requested;
//  - after deploying, the script reads /api/studio/version back and fails if
//    the reported SHA does not match, then prints the rollback command.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "..", "..");
const configPath = join(repoRoot, "cloudflare", "staging", "wrangler.toml");
const metaPath = join(repoRoot, "cloudflare", "staging", "out", "build-meta.json");
const STAGING_WORKER = "sr-studio-staging";
const VERSION_URL = "https://sr-studio-staging.rivercheng1021.workers.dev/api/studio/version";

function arg(name) {
  const idx = process.argv.indexOf(`--${name}`);
  return idx > -1 ? process.argv[idx + 1] : undefined;
}

function fail(message) {
  console.error(`deploy-worker: ${message}`);
  process.exit(1);
}

function git(args) {
  return execFileSync("git", args, { cwd: repoRoot, encoding: "utf8" }).trim();
}

const dryRun = process.argv.includes("--dry-run");
const allowMailIngest = process.argv.includes("--enable-mail-ingest");
const headSha = git(["rev-parse", "HEAD"]);
const sha = (arg("sha") || headSha).toLowerCase();
if (!/^[0-9a-f]{40}$/.test(sha)) fail(`not a full git SHA: ${sha}`);

if (!existsSync(metaPath)) fail("cloudflare/staging/out/build-meta.json is missing; run build-worker.mjs first");
const meta = JSON.parse(readFileSync(metaPath, "utf8"));
if (meta.buildSha !== sha) fail(`assets were built from ${meta.buildSha}, but HEAD is ${sha}; rebuild before deploying`);
if (meta.dirty) fail("assets were built from a dirty working tree; rebuild from a clean commit");
if (meta.manualIntake) fail("assets were built for the public email-CTA launch candidate; rebuild without --manual-intake to deploy the Worker");

const config = readFileSync(configPath, "utf8");
if (!new RegExp(`^name\\s*=\\s*"${STAGING_WORKER}"`, "m").test(config)) {
  fail(`wrangler.toml is not the isolated staging Worker (${STAGING_WORKER}); refusing to deploy`);
}
if (/^STUDIO_ENVIRONMENT\s*=\s*"production"/m.test(config)) fail("config marks a production environment; staging only");
if (/^MAIL_INGEST_ENABLED\s*=\s*"true"/m.test(config) && !allowMailIngest) {
  fail("MAIL_INGEST_ENABLED=true in config but --enable-mail-ingest was not passed");
}

const deployArgs = [
  "exec", "--", "wrangler", "deploy",
  "--config", "cloudflare/staging/wrangler.toml",
  "--var", `STUDIO_BUILD_SHA:${sha}`,
  "--var", "STUDIO_ENVIRONMENT:staging",
  "--var", `MAIL_INGEST_ENABLED:${allowMailIngest ? "true" : "false"}`,
  "--var", "STUDIO_ENABLED:true",
];

console.log(`deploy-worker: ${STAGING_WORKER} <- ${sha} (${meta.builtAt})${dryRun ? " [dry run]" : ""}`);
console.log(`deploy-worker: $ npm ${deployArgs.join(" ")}`);
if (dryRun) process.exit(0);

const deploy = spawnSync("npm", deployArgs, {
  cwd: repoRoot,
  stdio: "inherit",
  shell: process.platform === "win32",
});
if (deploy.status !== 0) fail("wrangler deploy failed");

const res = await fetch(VERSION_URL, { headers: { "cache-control": "no-store" } });
if (!res.ok) fail(`deployed Worker version endpoint returned ${res.status}`);
const identity = await res.json();
if (identity.buildSha !== sha) fail(`deployed Worker reports buildSha ${identity.buildSha}, expected ${sha}`);
if (!identity.workerVersion) console.warn("deploy-worker: Worker version id not reported (version_metadata binding missing)");
if (identity.mailIngest !== allowMailIngest) fail(`mail ingest flag mismatch: ${identity.mailIngest}`);

console.log("deploy-worker: verified deployment identity");
console.log(JSON.stringify(identity, null, 2));
console.log(`deploy-worker: rollback -> npm exec -- wrangler rollback --config cloudflare/staging/wrangler.toml`);
