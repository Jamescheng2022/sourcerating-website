import type { Metadata } from "next";
import type { ReactNode } from "react";

// Everything under /studio stays out of search until the owner approves the
// release. This covers the routes that have no locale layout above them
// (/studio, /studio/privacy, /studio/credits, /studio/request); routes that set
// their own metadata (demo, preview, admin, locale pages) repeat the same value.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

const FONT_HREF =
  "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Noto+Kufi+Arabic:wght@400;600;700&family=Noto+Nastaliq+Urdu:wght@400;600;700&family=Noto+Sans:wght@400;600;700&family=Noto+Sans+SC:wght@400;600;700&display=swap";

export default function StudioLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link rel="stylesheet" href={FONT_HREF} />
      {children}
    </>
  );
}
