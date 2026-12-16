import type { Metadata } from "next";
import type { ReactNode } from "react";

// The Studio surface stays out of search until the owner approves the release.
// Demo and preview routes already set their own noindex; this covers the
// landing, request, privacy and credits pages in one place.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function LocaleLayout({ children }: { children: ReactNode }) {
  return children;
}
