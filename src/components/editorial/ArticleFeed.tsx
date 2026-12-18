import Link from "next/link";
import { Fragment } from "react";
import { NewsletterSignup } from "@/components/editorial/NewsletterSignup";
import { ArticleViews } from "@/components/editorial/ArticleViews";
import type { FeedPost } from "@/lib/feed-post";
import { articleTopics } from "@/lib/topics";
import { feedHref, feedPageCount, feedPageSlice, normalizeArticleFeedParams, normalizeFeedPage, type QueryValue } from "@/lib/article-feed-params";

export function ArticleFeed({ posts, topic = "All", query = "", page }: { posts: FeedPost[]; topic?: QueryValue; query?: QueryValue; page?: QueryValue }) {
  const filter = normalizeArticleFeedParams({ topic, q: query });
  // Search and topics always cover the whole library; pagination only splits the result.
  const matches = posts.filter((p) =>
    (filter.topic === "All" || articleTopics(p.slug, p.category).includes(filter.topic)) &&
    `${p.title} ${p.excerpt} ${articleTopics(p.slug, p.category).join(" ")}`.toLowerCase().includes(filter.query.toLowerCase()));
  const pages = feedPageCount(matches.length);
  const current = normalizeFeedPage(page, pages);
  const shown = feedPageSlice(matches, current);
  // Lead plus one full row of cards, then the signup.
  const signupAfter = Math.min(current === 1 ? 3 : 2, shown.length - 1);

  return (
    <div className="editorial-feed-layout">
      <section aria-label="Articles" className="editorial-feed">
        <h1 className="sr-only">{filter.topic === "All" ? "Procurement articles" : filter.topic}</h1>
        {filter.query && <p className="editorial-results">{matches.length} results for “{filter.query}”</p>}
        <div className="editorial-grid">
          {shown.map((p, index) => {
            const lead = current === 1 && index === 0;
            return (
              <Fragment key={p.slug}>
                <article className="editorial-card" data-lead={lead || undefined}>
                  {p.coverImage && (
                    <Link href={`/blog/${p.slug}`} tabIndex={-1} aria-hidden="true">
                      <img src={p.coverImage.src} alt="" loading={lead ? "eager" : "lazy"} width={p.coverImage.width} height={p.coverImage.height} />
                    </Link>
                  )}
                  <div>
                    <span className="editorial-category">{articleTopics(p.slug, p.category)[0]}</span>
                    <Link href={`/blog/${p.slug}`}><h2>{p.title}</h2></Link>
                    <p>{p.excerpt}</p>
                    <div className="editorial-meta">
                      {lead && <>James Cheng · </>}<time dateTime={p.date}>{p.date}</time> · {p.readTime} · <ArticleViews slug={p.slug} publishedAt={p.date} />
                    </div>
                  </div>
                </article>
                {index === signupAfter && <NewsletterSignup />}
              </Fragment>
            );
          })}
        </div>
        {!matches.length && <p>No matching articles. <Link href="/blog">See all articles</Link></p>}
        {pages > 1 && (
          <nav aria-label="Article pages" className="editorial-pager">
            {/* Plain links: a full load starts the new page at the top, for keyboard users too. */}
            {current > 1 && <a href={feedHref({ ...filter, page: current - 1 })} rel="prev">Previous</a>}
            <span>Page {current} of {pages}</span>
            {current < pages && <a href={feedHref({ ...filter, page: current + 1 })} rel="next">Next</a>}
          </nav>
        )}
      </section>
      <aside className="editorial-author">
        <h2>James Cheng</h2>
        <p>International procurement, global sourcing and cross-border trade.</p>
        <Link href="/about">About the author →</Link>
        <a href="mailto:contact@sourcerating.com">contact@sourcerating.com</a>
        <a href="https://www.linkedin.com/in/hcrdi/">LinkedIn</a>
      </aside>
    </div>
  );
}
