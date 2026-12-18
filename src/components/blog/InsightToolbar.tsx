import Link from "next/link";
import { topics } from "@/lib/topics";

// Search and topic filters belong to the article library, not to the site header.
export function InsightToolbar({ query, topic }: { query: string; topic: string }) {
  return (
    <div className="insight-toolbar">
      <div className="insight-search-row">
        <p className="insight-title">SR Insight</p>
        <form action="/blog" role="search">
          <label htmlFor="site-search" className="sr-only">Search articles</label>
          <input key={query} id="site-search" name="q" type="search" defaultValue={query} placeholder="Search procurement topics…" />
          <button type="submit" aria-label="Search articles">Search</button>
        </form>
      </div>
      <nav aria-label="Article topics" className="editorial-topics">
        {topics.map((t) => (
          <Link key={t} href={t === "All" ? "/blog" : `/blog?topic=${encodeURIComponent(t)}`} aria-current={t === topic && !query ? "page" : undefined}>{t}</Link>
        ))}
      </nav>
    </div>
  );
}
