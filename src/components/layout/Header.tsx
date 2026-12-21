"use client";
import Link from "next/link";
import { SrStudioMark } from "@/components/studio/v2/SrStudioMark";

export function Header() {
  return (
    <header className="editorial-header">
      <div className="site-bar">
        <Link href="/" className="editorial-logo" aria-label="SR Insight home">
          <SrStudioMark size={40} />
          SR Insight
        </Link>
        <nav aria-label="Main" className="site-nav">
          {/* A full page load, so Studio's document styles never carry back to this site. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/studio/en/v2">SR Studio</a>
        </nav>
      </div>
    </header>
  );
}
