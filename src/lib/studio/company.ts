// The visitor's own company name, typed into the template feed and echoed into
// the demo pages (?company=... or the session value). It is untrusted input
// that ends up in page text and the enquiry email subject, so it is reduced to
// letters, digits, spaces and common business punctuation and truncated.
export const COMPANY_KEY = "sr-studio-company";
export const COMPANY_MAX = 60;

// \p{L} letters of every script, \p{M} combining marks (Arabic/Indic scripts),
// \p{N} digits; punctuation limited to . , & ' ’ - ( ) / + and the middle dot.
const DISALLOWED = /[^\p{L}\p{M}\p{N} .,&'’()/+·-]/gu;

export function sanitizeCompany(raw: string | null | undefined): string {
  if (!raw) return "";
  return raw
    .normalize("NFC")
    .replace(DISALLOWED, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, COMPANY_MAX)
    .trim();
}

/** Live filtering while typing: same character set, but keeps a trailing space. */
export function cleanCompanyInput(raw: string): string {
  return raw.normalize("NFC").replace(DISALLOWED, "").replace(/\s{2,}/g, " ").replace(/^\s+/, "").slice(0, COMPANY_MAX);
}

/** Carries the visitor's company name to a demo URL as ?company=..., keeping any #hash. */
export function withCompany(href: string, company: string): string {
  if (!company) return href;
  const [path, hash] = href.split("#");
  return `${path}?company=${encodeURIComponent(company)}${hash ? `#${hash}` : ""}`;
}
