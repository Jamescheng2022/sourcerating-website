import Link from "next/link";
import { SrStudioMark } from "@/components/studio/v2/SrStudioMark";

// The same bar, mark and wordmark as SR Studio v2 (src/app/studio/v2.css), with "Insight" as the word.
// Studio links are full page loads so Studio's document styles never carry back to this site.
export function InsightHeader() {
  return (
    <header className="ins-top">
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&family=Inter:wght@400;500;600;700&display=swap" />
      <div className="ins-top-in">
        <Link href="/blog" className="ins-logo" aria-label="SR Insight">
          <SrStudioMark size={34} className="ins-logo-mark" />
          <span className="ins-logo-word" aria-hidden="true">
            <span className="ins-logo-sr">SR</span>
            <span className="ins-logo-name">Insight</span>
          </span>
        </Link>
        <nav aria-label="Channels" className="ins-switch">
          <Link href="/blog" aria-current="page">SR Insight</Link>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/studio/en/v2">SR Studio</a>
        </nav>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a className="ins-btn" href="/studio/en/v2">SR Studio <span aria-hidden="true">↗</span></a>
      </div>
    </header>
  );
}
