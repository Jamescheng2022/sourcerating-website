"use client";

import { useEffect } from "react";
import { STUDIO_TEMPLATES } from "@/lib/studio/core";
import { legacyToV2Href } from "@/lib/studio/v2";
import type { LocaleCode } from "@/lib/studio/i18n";

const SLUGS = STUDIO_TEMPLATES.map((t) => t.slug);

// What a classic Studio route renders in the isolated preview: a bare hand-over
// to the matching v2 view. None of the classic page's markup is shipped. The
// link is in the static HTML (it works without scripts); with scripts the
// visitor is moved on at once and the classic URL does not stay in the history.
// `?template=` of the classic enquiry page is read on the client, because the
// static export has no server search params.
export function LegacyToV2({ locale, rest }: { locale: LocaleCode; rest: readonly string[] }) {
  const fallback = legacyToV2Href(locale, rest, SLUGS, null);
  useEffect(() => {
    let template: string | null = null;
    try {
      template = new URLSearchParams(window.location.search).get("template");
    } catch { /* no URL access: the fallback link still works */ }
    window.location.replace(legacyToV2Href(locale, rest, SLUGS, template));
  }, [locale, rest]);

  return (
    <div className="ws-page" data-v2-redirect="" style={{ padding: "80px 20px", textAlign: "center" }}>
      <a href={fallback} style={{ fontWeight: 700, textDecoration: "underline", textUnderlineOffset: 4 }}>SourceRating Studio</a>
    </div>
  );
}
