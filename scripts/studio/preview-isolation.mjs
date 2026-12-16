// Search-engine isolation for the Studio preview / staging static export.
//
// `next build` with STUDIO_STATIC_EXPORT exports the whole marketing site, not
// only /studio. Without these steps the isolated preview host would publish the
// main-site pages as indexable, serve the production sitemap/ads.txt/llms.txt
// and a robots.txt that allows everything (AUDIT-R13 A1). The production `main`
// branch, public/robots.txt and the real domain are never touched: only the
// copied export directory is rewritten.
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const PREVIEW_ROBOTS_TXT = "User-agent: *\nDisallow: /\n";
export const PREVIEW_HEADERS = `/*
  X-Robots-Tag: noindex, nofollow, noarchive
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
`;
// Files that describe the production site to crawlers and must not be hosted
// on a preview origin.
export const PRODUCTION_ONLY_FILES = ["sitemap.xml", "ads.txt", "llms.txt"];

export function applyPreviewIsolation(dir) {
  for (const name of PRODUCTION_ONLY_FILES) rmSync(join(dir, name), { force: true });
  writeFileSync(join(dir, "robots.txt"), PREVIEW_ROBOTS_TXT, "utf8");
  writeFileSync(join(dir, "_headers"), PREVIEW_HEADERS, "utf8");
}

function* htmlFiles(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) yield* htmlFiles(full);
    else if (entry.name.endsWith(".html")) yield full;
  }
}

/** Returns a list of problems; an empty list means the export is isolated. */
export function auditPreviewIsolation(dir) {
  const problems = [];
  for (const name of PRODUCTION_ONLY_FILES) {
    if (existsSync(join(dir, name))) problems.push(`${name} must not be shipped in the preview export`);
  }
  const robotsPath = join(dir, "robots.txt");
  if (!existsSync(robotsPath)) problems.push("robots.txt is missing");
  else {
    const robots = readFileSync(robotsPath, "utf8");
    if (!/^Disallow:\s*\/\s*$/m.test(robots)) problems.push("robots.txt does not disallow everything");
    if (/^Allow:/im.test(robots) || /sitemap:/i.test(robots)) problems.push("robots.txt still advertises Allow/Sitemap");
  }
  const headersPath = join(dir, "_headers");
  if (!existsSync(headersPath) || !/X-Robots-Tag:\s*noindex/i.test(readFileSync(headersPath, "utf8"))) {
    problems.push("_headers does not set X-Robots-Tag: noindex");
  }
  const studioRoot = join(dir, "studio");
  const studioPages = [join(dir, "studio.html")];
  if (existsSync(studioRoot)) studioPages.push(...htmlFiles(studioRoot));
  for (const file of studioPages) {
    if (!existsSync(file)) continue;
    const html = readFileSync(file, "utf8");
    const rel = file.slice(dir.length + 1).replace(/\\/g, "/");
    if (!/<meta[^>]+name="robots"[^>]+content="[^"]*noindex/i.test(html)) problems.push(`${rel}: no robots noindex meta`);
    if (/<link[^>]+rel="canonical"[^>]+href="https:\/\/(www\.)?sourcerating\.com\/studio/i.test(html)) {
      problems.push(`${rel}: canonical points at the production /studio URL`);
    }
    if (/<link[^>]+rel="alternate"[^>]+hrefLang=/i.test(html) || /<link[^>]+hreflang=/i.test(html)) {
      problems.push(`${rel}: hreflang alternates point at production`);
    }
  }
  return problems;
}
