"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { Search } from "lucide-react";
import type { FeedBasePath } from "@/lib/article-feed-params";
import { filterTopics } from "@/lib/topics";

// Search and topic filters belong to the article library, not to the site header.
export function InsightToolbar({ query, topic, basePath = "/blog" }: { query: string; topic: string; basePath?: FeedBasePath }) {
  const chips = useRef<HTMLElement>(null);
  // On narrow screens the chosen topic may be off to the side: bring it into the row.
  useEffect(() => {
    const row = chips.current;
    const current = row?.querySelector<HTMLElement>('[aria-current="page"]');
    if (row && current) row.scrollLeft += current.getBoundingClientRect().left - row.getBoundingClientRect().left - 8;
  }, [topic, query]);
  const hrefFor = (value: string) => value === "All" ? basePath : `${basePath}?topic=${encodeURIComponent(value)}`;

  return (
    <div className="ins-filter">
      <div className="ins-filter-in">
        <nav aria-label="Article topics" className="ins-chips" ref={chips}>
          {filterTopics.map((t) => (
            <Link key={t} href={hrefFor(t)} aria-current={t === topic && !query ? "page" : undefined}>{t}</Link>
          ))}

        </nav>
          <details className="ins-more-menu"><summary>More</summary><div>{filterTopics.slice(3).map((t) => <Link key={t} href={hrefFor(t)}>{t}</Link>)}</div></details>
        <form action={basePath} role="search" className="ins-search">
          <button type="submit" aria-label="Search articles"><Search size={17} aria-hidden="true" /></button>
          <label htmlFor="site-search" className="sr-only">Search articles</label>
          <input key={query} id="site-search" name="q" type="search" enterKeyHint="search" defaultValue={query} placeholder="Search" />
        </form>
      </div>
    </div>
  );
}
