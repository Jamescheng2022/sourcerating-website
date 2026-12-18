"use client";
import Link from "next/link";
import { useEffect } from "react";
import { ArrowUpRight, Newspaper, Search } from "lucide-react";

const SEARCH_ID = "site-search";

/** Phone thumb bar. Search focuses the field on the library; from an article it opens the library first. */
export function InsightBar() {
  useEffect(() => {
    if (window.location.hash === `#${SEARCH_ID}`) document.getElementById(SEARCH_ID)?.focus({ preventScroll: true });
  }, []);
  return (
    <nav className="ins-bar" aria-label="SR Insight shortcuts">
      <ul>
        <li><Link href="/blog"><Newspaper size={21} aria-hidden="true" /><span>Insight</span></Link></li>
        <li>
          <a
            href={`/blog#${SEARCH_ID}`}
            onClick={(event) => {
              const field = document.getElementById(SEARCH_ID);
              if (!field) return;
              // Focus inside the tap itself, so phones open the keyboard.
              event.preventDefault();
              field.focus({ preventScroll: true });
            }}
          >
            <Search size={21} aria-hidden="true" /><span>Search</span>
          </a>
        </li>
        <li className="ins-bar-primary">
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/studio/en/v2"><ArrowUpRight size={21} aria-hidden="true" /><span>Studio</span></a>
        </li>
      </ul>
    </nav>
  );
}
