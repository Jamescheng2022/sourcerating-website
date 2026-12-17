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

const FONT_HREF =
  "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Noto+Kufi+Arabic:wght@400;600;700&family=Noto+Nastaliq+Urdu:wght@400;600;700&family=Noto+Sans:wght@400;600;700&family=Noto+Sans+SC:wght@400;600;700&display=swap";

// The editorial site's header and footer are children of <body>; Studio pages
// have their own chrome. A plain rule (not :has(), which older and in-app
// browsers ignore) hides them for as long as this layout is mounted.
const HIDE_SITE_CHROME = "body>.editorial-header,body>.editorial-footer{display:none}";

export default function StudioLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <style>{HIDE_SITE_CHROME}</style>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link rel="stylesheet" href={FONT_HREF} />
      {children}
    </>
  );
}
