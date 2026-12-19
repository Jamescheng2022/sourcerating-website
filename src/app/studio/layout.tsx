import type { Metadata } from "next";
import type { ReactNode } from "react";
import { siteConfig } from "@/data/site-config";
import { STUDIO_PREVIEW_BUILD } from "@/lib/studio/seo";

// Everything under /studio stays out of search until the owner approves the
// release. This covers the routes that have no locale layout above them
// (/studio, /studio/privacy, /studio/credits, /studio/request); routes that set
// their own metadata (demo, preview, admin, locale pages) repeat the same value.
//
// The root layout's openGraph carries og:url = the production home page. Pages
// that do not set their own openGraph would inherit it, so the preview export
// replaces it with a url-less object (N2); production builds keep the default.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
  ...(STUDIO_PREVIEW_BUILD ? { openGraph: { siteName: siteConfig.name, type: "website" as const } } : {}),
};

// Brand type (Plus Jakarta Sans, Inter, IBM Plex Mono, IBM Plex Sans Arabic) is
// self-hosted via next/font/google in the root layout (src/app/layout.tsx),
// generating local WOFF2 assets with display: swap and zero external font requests.
// CJK (zh) and Thai (th) fall back cleanly to system UI fonts.

// The editorial site's header and footer are children of <body>; Studio pages
// have their own chrome. A plain rule (not :has(), which older and in-app
// browsers ignore) hides them for as long as this layout is mounted.
const HIDE_SITE_CHROME = "body>.editorial-header,body>.editorial-footer{display:none}";

export default function StudioLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <style>{HIDE_SITE_CHROME}</style>
      {children}
    </>
  );
}
