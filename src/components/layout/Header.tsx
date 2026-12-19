"use client";
import Link from "next/link";
import { SrStudioMark } from "@/components/studio/v2/SrStudioMark";
import { usePathname } from "next/navigation";

export function Header() {
  const path = usePathname() || "";
  return (
    <header className="editorial-header">
      <div className="site-bar">
        <Link href="/" className="editorial-logo" aria-label="SourceRating home">
          <SrStudioMark size={40} />
          SourceRating
        </Link>
        <nav aria-label="Main" className="site-nav">
          <Link href="/" aria-current={path === "/" || path.startsWith("/blog") ? "page" : undefined}>SR Insight</Link>
          {/* A full page load, so Studio's document styles never carry back to this site. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/studio/en/v2">SR Studio</a>
        </nav>
      </div>
    </header>
  );
}
