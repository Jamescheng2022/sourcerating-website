"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function Header() {
  const path = usePathname() || "";
  return (
    <header className="editorial-header">
      <div className="site-bar">
        <Link href="/" className="editorial-logo" aria-label="SourceRating home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/source-rating-mark.svg" alt="" width={40} height={40} />
          SourceRating
        </Link>
        <nav aria-label="Main" className="site-nav">
          {/* A full page load, so Studio's document styles never carry back to this site. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/studio/en/v2">SR Studio</a>
          <Link href="/blog" aria-current={path.startsWith("/blog") ? "page" : undefined}>SR Insight</Link>
        </nav>
        <Link href="/#early-access" className="site-cta">Request early access</Link>
      </div>
    </header>
  );
}
