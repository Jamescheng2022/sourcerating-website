#!/usr/bin/env node
// Reproducible static-export build for the Studio staging Worker.
//
// The export mode is a committed switch (STUDIO_STATIC_EXPORT=true in
// next.config.ts). This script records the exact commit that produced the
// assets in cloudflare/staging/out/build-meta.json, which
// deploy-worker.mjs verifies before and after deploying.
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { applyPreviewIsolation, auditPreviewIsolation } from "./preview-isolation.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "..", "..");
const exportDir = join(repoRoot, "out");
// --site keeps "/" and "/blog" in the export (the whole-site Cloudflare preview).
// It writes to its own folder so the Studio deploy scripts never pick it up.
const site = process.argv.includes("--site");
const targetDir = join(repoRoot, "cloudflare", site ? "site-preview" : "staging", "out");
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
// Launch candidate: public marketing build that takes enquiries by email
// instead of the staging form. Baked at build time, so the flag is part of the
// recorded build metadata.
const manualIntake = site || process.argv.includes("--manual-intake");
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

console.log(`build-worker: building static export for ${sha}${manualIntake ? " (public email CTA)" : ""}`);
if (existsSync(exportDir)) rmSync(exportDir, { recursive: true, force: true });

// Next.js route handlers cannot be part of `output: "export"` (POST/PUT/DELETE
// cannot be prerendered), and two marketing routes are server-rendered from
// query parameters. In this topology the Worker serves /api/* itself and the
// Studio surface only, so the export build parks those routes in private
// folders (`_name` is not routed by the App Router). Every move is reverted.
const parked = [
  ["src/app/api", "src/app/_api"],
  ...(site ? [] : [["src/app/page.tsx", "src/app/_page.tsx"], ["src/app/blog", "src/app/_blog"]]),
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
    env: {
      ...process.env,
      STUDIO_STATIC_EXPORT: "true",
      NODE_ENV: "production",
      // The isolated preview shows the v2 experience only: every classic route
      // becomes a hand-over to its v2 view (src/lib/studio/preview-mode.ts).
      NEXT_PUBLIC_STUDIO_V2_ONLY: "1",
      ...(manualIntake ? { NEXT_PUBLIC_STUDIO_MANUAL_INTAKE: "1" } : {}),
      // No /api/contact or /api/risk-screen on the static preview.
      ...(site ? { NEXT_PUBLIC_STATIC_PREVIEW: "1" } : {}),
    },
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
if (!existsSync(join(exportDir, "studio", "en", "v2.html"))) fail("next build is missing the Studio v2 experience (out/studio/en/v2.html)");
for (const sample of ["trading.html", join("trading", "products.html"), join("construction-steel", "contact.html")]) {
  if (!existsSync(join(exportDir, "studio", "en", "v2", "sample", sample))) fail(`next build is missing the v2 sample page (out/studio/en/v2/sample/${sample})`);
}

if (site) {
  for (const page of ["index.html", "blog.html"]) {
    if (!existsSync(join(exportDir, page))) fail(`--site build is missing out/${page}`);
  }
}

// The enquiry is a view of the v2 page and a server-rendered part of it, so the
// intake mode is baked into the HTML. Assert the requested mode actually reached
// the export instead of trusting the environment variable.
const v2Html = readFileSync(join(exportDir, "studio", "en", "v2.html"), "utf8");
if (manualIntake) {
  if (!v2Html.includes("mailto:contact@sourcerating.com")) fail("--manual-intake build has no email CTA in the v2 enquiry view");
  if (v2Html.includes('name="products"')) fail("--manual-intake build still contains the intake form");
} else if (!v2Html.includes('name="products"')) {
  fail("Worker build is missing the intake form in the v2 enquiry view");
}

rmSync(targetDir, { recursive: true, force: true });
mkdirSync(targetDir, { recursive: true });
cpSync(exportDir, targetDir, { recursive: true });

if (site) {
  // Next on Windows writes its route-prefetch files as folders
  // (__next.blog/__PAGE__.txt) but the browser asks for __next.blog.__PAGE__.txt.
  const flatten = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const full = join(dir, entry.name);
      if (!entry.name.startsWith("__next.")) {
        flatten(full);
        continue;
      }
      const move = (from, name) => {
        for (const child of readdirSync(from, { withFileTypes: true })) {
          if (child.isDirectory()) move(join(from, child.name), `${name}.${child.name}`);
          else renameSync(join(from, child.name), join(dir, `${name}.${child.name}`));
        }
      };
      move(full, entry.name);
      rmSync(full, { recursive: true, force: true });
    }
  };
  flatten(targetDir);
  writeFileSync(join(targetDir, "_redirects"), "/favicon.ico /brand/source-rating-mark.svg 302\n", "utf8");
}

// The export contains the whole marketing site. Keep every copy of it out of
// search engines and drop the production-only crawler files, then prove it.
applyPreviewIsolation(targetDir);
const isolationProblems = auditPreviewIsolation(targetDir, { v2Only: true });
if (isolationProblems.length) fail(`preview isolation audit failed:\n  - ${isolationProblems.join("\n  - ")}`);

const meta = {
  buildSha: sha,
  builtAt: new Date().toISOString(),
  node: process.version,
  dirty: Boolean(dirty),
  manualIntake,
  v2Only: true,
  site,
  subject: git(["show", "-s", "--format=%s", "HEAD"]),
};
writeFileSync(metaPath, `${JSON.stringify(meta, null, 2)}\n`, "utf8");

console.log(`build-worker: wrote ${metaPath}`);
console.log(
  site
    ? "build-worker: next step -> node scripts/site/deploy-preview.mjs"
    : manualIntake
    ? "build-worker: next step -> node scripts/studio/deploy-pages.mjs (public launch candidate)"
    : `build-worker: next step -> node scripts/studio/deploy-worker.mjs --sha ${sha}`,
);
