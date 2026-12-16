import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DocumentLocale } from "@/components/studio/DocumentLocale";
import { isLocale, localeDir } from "@/lib/studio/i18n";

// The Studio surface stays out of search until the owner approves the release.
// Demo and preview routes already set their own noindex; this covers the
// landing, request, privacy and credits pages in one place.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) return children;
  return (
    <>
      <DocumentLocale lang={locale} dir={localeDir(locale)} />
      {children}
    </>
  );
}
