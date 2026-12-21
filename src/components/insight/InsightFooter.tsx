import Link from "next/link";
import { Linkedin, Youtube } from "lucide-react";
import { SrStudioMark } from "@/components/studio/v2/SrStudioMark";
import { InsightBar } from "@/components/insight/InsightBar";
import { siteConfig } from "@/data/site-config";

const SOCIAL_ICONS = {
  linkedin: Linkedin,
  youtube: Youtube,
} as const;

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
          <div className="ins-foot-links">
            <nav aria-label="Site links">
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a href="/studio/en/v2">SR Studio</a>
              <Link href="/about">About the author</Link>
              <a href={`mailto:${email}`}>Contact</a>
              <Link href="/risk-screen">Risk screen</Link>
              <Link href="/privacy">Privacy</Link>
              <Link href="/terms">Terms</Link>
            </nav>
            <nav className="ins-foot-social" aria-label="Official channels">
              {siteConfig.social.official.map((item) => {
                const Icon = SOCIAL_ICONS[item.id];
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Icon size={15} strokeWidth={1.9} aria-hidden="true" />
                    <span>{item.label}</span>
                  </a>
                );
              })}
            </nav>
          </div>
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
