import Link from "next/link";
import { SrStudioMark } from "@/components/studio/v2/SrStudioMark";
import { InsightBar } from "@/components/insight/InsightBar";
import { siteConfig } from "@/data/site-config";

export function InsightFooter() {
  const { email } = siteConfig.contact;
  return (
    <>
      <footer className="ins-foot">
        <div className="ins-foot-in">
          <Link href="/" className="ins-logo" aria-label="SR Insight home">
            <SrStudioMark size={34} className="ins-logo-mark" />
            <span className="ins-logo-word" aria-hidden="true">
              <span className="ins-logo-sr">SR</span>
              <span className="ins-logo-name">Insight</span>
            </span>
          </Link>
          <nav aria-label="Site links">
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/studio/en/v2">SR Studio</a>
            <Link href="/about">About the author</Link>
            <a href={`mailto:${email}`}>Contact</a>
            <Link href="/risk-screen">Risk screen</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
          </nav>
          <p>
            © {new Date().getFullYear()} AnThai Ventures LLC. {siteConfig.operatorNotice} Contact:{" "}
            <a href={`mailto:${email}`}>{email}</a>
          </p>
        </div>
      </footer>
      <InsightBar />
    </>
  );
}
