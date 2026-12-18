import Link from "next/link";
import { NewsletterSignup } from "@/components/editorial/NewsletterSignup";
import { StudioBanner } from "@/components/insight/StudioBanner";
import type { FeedPost } from "@/lib/feed-post";
import { articleTopics } from "@/lib/topics";
import { feedHref, feedPageCount, feedPageSlice, normalizeArticleFeedParams, normalizeFeedPage, type QueryValue } from "@/lib/article-feed-params";

const shortDate = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

// Picture, topic, title, date: no summaries in the library. A plain function, not a component,
// so the <article> elements are part of the feed's own tree.
function card(p: FeedPost, lead = false) {
  return (
    <article className="editorial-card" key={p.slug} data-lead={lead || undefined}>
      {p.coverImage && (
        <span className="ins-shot">
          <img src={p.coverImage.src} alt="" loading={lead ? "eager" : "lazy"} width={p.coverImage.width} height={p.coverImage.height} />
        </span>
      )}
      <div className="ins-text">
        <span className="ins-kicker">{articleTopics(p.slug, p.category)[0]}</span>
        <h2><Link href={`/blog/${p.slug}`}>{p.title}</Link></h2>
        <time className="ins-date" dateTime={p.date}>{shortDate(p.date)}</time>
      </div>
    </article>
  );
}

export function ArticleFeed({ posts, topic = "All", query = "", page }: { posts: FeedPost[]; topic?: QueryValue; query?: QueryValue; page?: QueryValue }) {
  const filter = normalizeArticleFeedParams({ topic, q: query });
  // Search and topics always cover the whole library; pagination only splits the result.
  const matches = posts.filter((p) =>
    (filter.topic === "All" || articleTopics(p.slug, p.category).includes(filter.topic)) &&
    `${p.title} ${p.excerpt} ${articleTopics(p.slug, p.category).join(" ")}`.toLowerCase().includes(filter.query.toLowerCase()));
  const pages = feedPageCount(matches.length);
  const current = normalizeFeedPage(page, pages);
  const shown = feedPageSlice(matches, current);
  // Page 1 steps down: one lead, two large, three medium, then text rows. Later pages are medium cards.
  const first = current === 1;
  const lead = first ? shown[0] : undefined;
  const half = first ? shown.slice(1, 3) : [];
  const third = first ? shown.slice(3, 6) : shown;
  const archive = first ? shown.slice(6) : [];

  return (
    <div className="ins-lib">
      <section aria-label="Articles" className="editorial-feed ins-wrap">
        <h1 className="sr-only">{filter.topic === "All" ? "Procurement articles" : filter.topic}</h1>
        {filter.query && <p className="ins-results">{matches.length} results for “{filter.query}”</p>}
        {lead && card(lead, true)}
        {half.length > 0 && <div className="ins-tier ins-half">{half.map((p) => card(p))}</div>}
        {third.length > 0 && <div className="ins-tier ins-third">{third.map((p) => card(p))}</div>}
        {shown.length > 0 && <NewsletterSignup />}
        {archive.length > 0 && (
          <>
            <p className="ins-more">More from SR Insight</p>
            <div className="ins-archive">{archive.map((p) => card(p))}</div>
          </>
        )}
        {!matches.length && <p className="ins-empty">No matching articles. <Link href="/blog">See all articles</Link></p>}
        {pages > 1 && (
          <nav aria-label="Article pages" className="editorial-pager">
            {/* Plain links: a full load starts the new page at the top, for keyboard users too. */}
            {current > 1 && <a href={feedHref({ ...filter, page: current - 1 })} rel="prev">Previous</a>}
            <span>Page {current} of {pages}</span>
            {current < pages && <a href={feedHref({ ...filter, page: current + 1 })} rel="next">Next</a>}
          </nav>
        )}
      </section>
      <StudioBanner />
    </div>
  );
}
