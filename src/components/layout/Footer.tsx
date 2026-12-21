import Link from "next/link";
import { siteConfig } from "@/data/site-config";
import { studioEnabled } from "@/lib/studio/availability";

export function Footer() {
  const { email } = siteConfig.contact;

  return (
    <footer className="editorial-footer">
      <div>
        <Link href="/">SourceRating</Link>
        <span>
          © {new Date().getFullYear()} AnThai Ventures LLC. {siteConfig.operatorNotice} Contact:{" "}
          <a href={`mailto:${email}`}>{email}</a>
        </span>
      </div>
      <div>
        <Link href="/about">About the author</Link>
        {/* Fail-closed: the Studio service is linked only when enabled with a
            durable backend; the demo pages remain reachable by URL. */}
        {studioEnabled() ? <Link href="/studio">Studio - free website preview</Link> : null}
        <a href={`mailto:${email}`}>Contact</a>
        <Link href="/privacy">Privacy</Link>
        <Link href="/terms">Terms</Link>
        {siteConfig.social.official.map((item) => (
          <a key={item.id} href={item.href} target="_blank" rel="noopener noreferrer">
            {item.label}
          </a>
        ))}
      </div>
    </footer>
  );
}
