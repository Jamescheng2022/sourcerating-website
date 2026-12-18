"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { ArrowLeft, Send } from "lucide-react";
import { STUDIO_TEMPLATES } from "@/lib/studio/core";
import { COMPANY_KEY, sanitizeCompany, withCompany } from "@/lib/studio/company";
import { localeDir, type LocaleCode } from "@/lib/studio/i18n";
import { v2ReturnHref } from "@/lib/studio/v2";

const noop = () => () => {};
const SLUGS = STUDIO_TEMPLATES.map((t) => t.slug);

// The visitor's company name on a sample page: `?company=` first, then the session value
// (typed in the template sheet). Same source as the name shown in the sample itself.
function readCompany(): string {
  try {
    const fromUrl = sanitizeCompany(new URLSearchParams(window.location.search).get("company"));
    if (fromUrl) {
      try { window.sessionStorage.setItem(COMPANY_KEY, fromUrl); } catch { /* storage unavailable */ }
      return fromUrl;
    }
    return sanitizeCompany(window.sessionStorage.getItem(COMPANY_KEY));
  } catch {
    return "";
  }
}

/**
 * The "Enquire" action of a full sample page. It leads back to the v2 enquiry for this template
 * and carries the company name two ways: the session already holds it, and `?company=` repeats it
 * in the link, so it also survives a new tab or blocked storage. The exported HTML has the plain
 * link; the name is added after hydration.
 */
export function V2SampleEnquire({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  const company = useSyncExternalStore(noop, readCompany, () => "");
  return (
    <a href={withCompany(href, company)} className={className} data-sample-enquire="">
      {children}
    </a>
  );
}

/**
 * The one Studio control on a full sample page: a slim floating pill in the top-end corner (top-left in
 * right-to-left languages) with the way back to the template deck and the blue Enquire action. At the top of
 * the page it sits level with the dark DEMO strip, which leaves room for it, so it never covers the sample's
 * own header; while scrolling it stays in the corner. The bottom-end corner belongs to the AI assistant
 * button (SiteAssistantSlot). It is not part of the sample's own navigation, so the template keeps its
 * four-item menu. Both links keep the template and carry the company name (the session value and
 * `?company=` in the link).
 */
export function V2SampleDock({
  locale,
  slug,
  enquireHref,
  backLabel,
  backAriaLabel,
  enquireLabel,
  groupLabel,
  tone,
}: {
  locale: LocaleCode;
  slug: string;
  enquireHref: string;
  backLabel: string;
  backAriaLabel: string;
  enquireLabel: string;
  groupLabel: string;
  tone: "light" | "dark";
}) {
  const company = useSyncExternalStore(noop, readCompany, () => "");
  return (
    <div className="v2-dock" data-tone={tone} dir={localeDir(locale)} role="group" aria-label={groupLabel} data-sample-dock="">
      <a href={withCompany(v2ReturnHref(locale, slug, SLUGS), company)} className="v2-dock-back" aria-label={backAriaLabel} data-v2-return="">
        <ArrowLeft size={14} aria-hidden="true" className="ab-flip" />
        <span>{backLabel}</span>
      </a>
      <a href={withCompany(enquireHref, company)} className="v2-dock-enquire" data-sample-enquire="">
        <Send size={13} aria-hidden="true" className="ab-flip" />
        <span>{enquireLabel}</span>
      </a>
    </div>
  );
}
