"use client";

import { useSyncExternalStore } from "react";
import { COMPANY_KEY, sanitizeCompany } from "@/lib/studio/company";

const noop = () => () => {};

// The visitor's own company name, if they typed one in the feed (?company=...
// or the session value). Read on the client only; the static export renders
// the fictional name and the swap happens after hydration. The name is
// filtered (letters, digits, spaces, common punctuation) and always carries a
// visible demo tag, so a sample page never reads as the company's real site.
export function readCompany(): string {
  try {
    const fromUrl = sanitizeCompany(new URLSearchParams(window.location.search).get("company"));
    if (fromUrl) {
      window.sessionStorage.setItem(COMPANY_KEY, fromUrl);
      return fromUrl;
    }
    return sanitizeCompany(window.sessionStorage.getItem(COMPANY_KEY));
  } catch {
    return "";
  }
}

export function DemoCompany({ name, demoLabel }: { name: string; demoLabel: string }) {
  const custom = useSyncExternalStore(noop, readCompany, () => "");
  return (
    <>
      <bdi>{custom || name}</bdi>
      {custom && <span className="dc-tag">{demoLabel}</span>}
    </>
  );
}
