"use client";

import type { LocaleCode } from "@/lib/studio/i18n";
import type { V2InfoPage } from "@/lib/studio/v2";
import { CreditsBody, PrivacyBody } from "../InfoPages";

// The privacy notice and the photo credits as views of the v2 page: the same text
// as the classic pages (one source), without leaving the experience.
export function V2Info({ locale, page }: { locale: LocaleCode; page: V2InfoPage }) {
  return <div className="v2-info">{page === "privacy" ? <PrivacyBody locale={locale} /> : <CreditsBody locale={locale} />}</div>;
}
