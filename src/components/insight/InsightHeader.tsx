import Link from "next/link";
import { SrStudioMark } from "@/components/studio/v2/SrStudioMark";

// The same bar, mark and wordmark as SR Studio v2 (src/app/studio/v2.css), with "Insight" as the word.
// Studio links are full page loads so Studio's document styles never carry back to this site.
export function InsightHeader() {
  return (
    <header className="ins-top">
      <div className="ins-top-in">
        <Link href="/" className="ins-logo" aria-label="SR Insight home">
          <SrStudioMark size={34} className="ins-logo-mark" />
          <span className="ins-logo-word" aria-hidden="true">
            <span className="ins-logo-sr">SR</span>
            <span className="ins-logo-name">Insight</span>
          </span>
        </Link>
        <nav aria-label="Channels" className="ins-switch">
          <Link href="/" aria-current="page">SR Insight</Link>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/studio/en/v2">SR Studio</a>
        </nav>

      </div>
    </header>
  );
}
