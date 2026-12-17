"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { COMPANY_KEY, sanitizeCompany, withCompany } from "@/lib/studio/company";

const noop = () => () => {};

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
