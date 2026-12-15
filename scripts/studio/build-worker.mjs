#!/usr/bin/env node
// Reproducible static-export build for the Studio staging Worker.
//
// The export mode is a committed switch (STUDIO_STATIC_EXPORT=true in
// next.config.ts). This script records the exact commit that produced the
// assets in cloudflare/staging/out/build-meta.json, which
// deploy-worker.mjs verifies before and after deploying.
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "..", "..");
const exportDir = join(repoRoot, "out");
const targetDir = join(repoRoot, "cloudflare", "staging", "out");
const metaPath = join(targetDir, "build-meta.json");

function arg(name) {
  const idx = process.argv.indexOf(`--${name}`);
  return idx > -1 ? process.argv[idx + 1] : undefined;
}

function fail(message) {
  console.error(`build-worker: ${message}`);
  process.exit(1);
}

function git(args) {
  return execFileSync("git", args, { cwd: repoRoot, encoding: "utf8" }).trim();
}

const allowDirty = process.argv.includes("--allow-dirty");
const requestedSha = arg("sha") || process.env.STUDIO_BUILD_SHA;
const headSha = git(["rev-parse", "HEAD"]);
const sha = (requestedSha || headSha).toLowerCase();
if (!/^[0-9a-f]{40}$/.test(sha)) fail(`not a full 40-character git SHA: ${sha}`);
if (sha !== headSha) fail(`requested SHA ${sha} is not the checked-out commit ${headSha}`);

const dirty = git(["status", "--porcelain"]);
if (dirty && !allowDirty) {
  fail("working tree is dirty; commit the exact source before building (or pass --allow-dirty for a local check)");
}
if (dirty) console.warn("build-worker: WARNING - building from a dirty working tree; the SHA does not fully describe these assets");

const config = readFileSync(join(repoRoot, "next.config.ts"), "utf8");
if (!config.includes("STUDIO_STATIC_EXPORT")) fail("next.config.ts is missing the STUDIO_STATIC_EXPORT switch");

console.log(`build-worker: building static export for ${sha}`);
if (existsSync(exportDir)) rmSync(exportDir, { recursive: true, force: true });

// Next.js route handlers cannot be part of `output: "export"` (POST/PUT/DELETE
// cannot be prerendered), and two marketing routes are server-rendered from
// query parameters. In this topology the Worker serves /api/* itself and the
// Studio surface only, so the export build parks those routes in private
// folders (`_name` is not routed by the App Router). Every move is reverted.
const parked = [
  ["src/app/api", "src/app/_api"],
  ["src/app/page.tsx", "src/app/_page.tsx"],
  ["src/app/blog", "src/app/_blog"],
];
for (const [from, to] of parked) {
  const absFrom = join(repoRoot, from);
  const absTo = join(repoRoot, to);
  if (!existsSync(absFrom)) fail(`${from} is missing; the exported surface would silently change`);
  if (existsSync(absTo)) fail(`${to} already exists; refusing to move ${from}`);
}
for (const [from, to] of parked) renameSync(join(repoRoot, from), join(repoRoot, to));

let status = null;
try {
  const build = spawnSync("npm", ["exec", "--", "next", "build"], {
    cwd: repoRoot,
    stdio: "inherit",
    shell: process.platform === "win32",
    env: { ...process.env, STUDIO_STATIC_EXPORT: "true", NODE_ENV: "production" },
  });
  status = build.status;
} finally {
  // process.exit() skips finally blocks, so the build result is checked after
  // the tree is restored.
  for (const [from, to] of [...parked].reverse()) renameSync(join(repoRoot, to), join(repoRoot, from));
}
if (status !== 0) fail("next build failed");

if (!existsSync(join(exportDir, "studio.html"))) fail("next build produced no Studio export (out/studio.html missing)");
if (!existsSync(join(exportDir, "studio", "en", "request.html"))) fail("next build is missing the request page");

rmSync(targetDir, { recursive: true, force: true });
mkdirSync(targetDir, { recursive: true });
cpSync(exportDir, targetDir, { recursive: true });

const meta = {
  buildSha: sha,
  builtAt: new Date().toISOString(),
  node: process.version,
  dirty: Boolean(dirty),
  subject: git(["show", "-s", "--format=%s", "HEAD"]),
};
writeFileSync(metaPath, `${JSON.stringify(meta, null, 2)}\n`, "utf8");

console.log(`build-worker: wrote ${metaPath}`);
console.log(`build-worker: next step -> node scripts/studio/deploy-worker.mjs --sha ${sha}`);
