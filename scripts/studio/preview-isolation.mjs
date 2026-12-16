// Search-engine isolation for the Studio preview / staging static export.
//
// `next build` with STUDIO_STATIC_EXPORT exports the whole marketing site, not
// only /studio. Without these steps the isolated preview host would publish the
// main-site pages as indexable, serve the production sitemap/ads.txt/llms.txt
// and a robots.txt that allows everything (AUDIT-R13 A1). The production `main`
// branch, public/robots.txt and the real domain are never touched: only the
// copied export directory is rewritten.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const PREVIEW_ROBOTS_TXT = "User-agent: *\nDisallow: /\n";
// Pages adds `Access-Control-Allow-Origin: *` to static assets by default; the
// `!` line detaches it so the preview is not readable cross-origin (A4).
export const PREVIEW_HEADERS = `/*
  X-Robots-Tag: noindex, nofollow, noarchive
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Content-Security-Policy: frame-ancestors 'none'
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()
  ! Access-Control-Allow-Origin
`;
// Files that describe the production site to crawlers. The preview does not
// host their production content, but it keeps an empty placeholder at each URL:
// deleting them would let the Pages edge keep serving the previous
// deployment's copy (N1), and a 404 gives a crawler nothing to read at all.
export const PRODUCTION_ONLY_FILES = ["sitemap.xml", "ads.txt", "llms.txt"];
export const PREVIEW_PLACEHOLDERS = {
  "sitemap.xml": '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"/>\n',
  "ads.txt": "# Isolated preview host: no advertising sellers are authorised here.\n",
  "llms.txt": "# Isolated preview host: no content is published for language models.\n",
};

/**
 * True when `body` is an empty placeholder of the given production-only file:
 * no sitemap entries, no ads.txt records, no llms.txt content, and no
 * production URL or publisher id anywhere in it.
 */
export function isPlaceholderBody(name, body) {
  if (/sourcerating\.com|pub-\d|an-thai/i.test(body)) return false;
  if (name === "sitemap.xml") return /<urlset[\s>/]/i.test(body) && !/<(url|sitemap|loc)[\s>]/i.test(body);
  // ads.txt / llms.txt placeholders may only carry comment or blank lines.
  return body.split(/\r?\n/).every((line) => line.trim() === "" || line.trim().startsWith("#"));
}

export function applyPreviewIsolation(dir) {
  for (const name of PRODUCTION_ONLY_FILES) writeFileSync(join(dir, name), PREVIEW_PLACEHOLDERS[name], "utf8");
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
    const file = join(dir, name);
    if (!existsSync(file)) problems.push(`${name} placeholder is missing (it must be an empty placeholder, not absent)`);
    else if (!isPlaceholderBody(name, readFileSync(file, "utf8"))) {
      problems.push(`${name} must be an empty placeholder without production URLs or entries`);
    }
  }
  const robotsPath = join(dir, "robots.txt");
  if (!existsSync(robotsPath)) problems.push("robots.txt is missing");
  else {
    const robots = readFileSync(robotsPath, "utf8");
    if (!/^Disallow:\s*\/\s*$/m.test(robots)) problems.push("robots.txt does not disallow everything");
    if (/^Allow:/im.test(robots) || /sitemap:/i.test(robots)) problems.push("robots.txt still advertises Allow/Sitemap");
  }
  const headersPath = join(dir, "_headers");
  const headers = existsSync(headersPath) ? readFileSync(headersPath, "utf8") : "";
  if (!/X-Robots-Tag:\s*noindex/i.test(headers)) problems.push("_headers does not set X-Robots-Tag: noindex");
  if (!/^\s*X-Frame-Options:\s*DENY\s*$/im.test(headers)) problems.push("_headers does not set X-Frame-Options: DENY");
  if (!/^\s*Content-Security-Policy:[^\n]*frame-ancestors\s+'none'/im.test(headers)) problems.push("_headers does not set CSP frame-ancestors 'none'");
  if (!/^\s*Permissions-Policy:/im.test(headers)) problems.push("_headers does not set Permissions-Policy");
  if (!/^\s*!\s*Access-Control-Allow-Origin\s*$/im.test(headers)) problems.push("_headers does not detach the default Access-Control-Allow-Origin: *");
  if (/^\s*Access-Control-Allow-Origin:\s*\*/im.test(headers)) problems.push("_headers sets a wildcard Access-Control-Allow-Origin");
  const studioRoot = join(dir, "studio");
  const studioPages = [join(dir, "studio.html")];
  if (existsSync(studioRoot)) studioPages.push(...htmlFiles(studioRoot));
  for (const file of studioPages) {
    if (!existsSync(file)) continue;
    const html = readFileSync(file, "utf8");
    const rel = file.slice(dir.length + 1).replace(/\\/g, "/");
    if (!/<meta[^>]+name="robots"[^>]+content="[^"]*noindex/i.test(html)) problems.push(`${rel}: no robots noindex meta`);
    if (/<meta[^>]+property="og:url"[^>]+content="https:\/\/(www\.)?sourcerating\.com/i.test(html)) {
      problems.push(`${rel}: og:url points at the production site`);
    }
    if (/\/_vercel\//.test(html)) problems.push(`${rel}: requests /_vercel/* (Vercel analytics does not exist on this host)`);
    if (/<link[^>]+rel="canonical"[^>]+href="https:\/\/(www\.)?sourcerating\.com\/studio/i.test(html)) {
      problems.push(`${rel}: canonical points at the production /studio URL`);
    }
    if (/<link[^>]+rel="alternate"[^>]+hrefLang=/i.test(html) || /<link[^>]+hreflang=/i.test(html)) {
      problems.push(`${rel}: hreflang alternates point at production`);
    }
  }
  return problems;
}
