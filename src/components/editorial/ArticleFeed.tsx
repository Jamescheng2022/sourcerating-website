import Link from "next/link";
import { NewsletterSignup } from "@/components/editorial/NewsletterSignup";
import { TenderFilterBar } from "@/components/editorial/TenderFilterBar";
import type { FeedPost } from "@/lib/feed-post";
import { feedHref, feedPageCount, feedPageSlice, normalizeArticleFeedParams, normalizeFeedPage, type FeedBasePath, type QueryValue } from "@/lib/article-feed-params";
import { tenderBucketOptions } from "@/lib/tender-buckets";
import { effectiveTenderStatus, tenderStatusLabel, tenderStatusRank } from "@/lib/tenders";
import { TENDERS_TOPIC } from "@/lib/topics";

const shortDate = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

// Picture, topic, title, date: no summaries in the library. A plain function, not a component,
// so the <article> elements are part of the feed's own tree.
function card(p: FeedPost, lead = false) {
  const tender = p.kind === "tender" ? p.tender : undefined;
  const tenderLine = tender
    ? `${tender.country} · ${tender.status === "open" ? "Closes" : "Deadline"} ${shortDate(tender.deadline)} · ${tenderStatusLabel(tender.status)}`
    : undefined;
  return (
    <article className="editorial-card" key={p.slug} data-lead={lead || undefined}>
      {p.coverImage && (
        <span className="ins-shot">
          <img src={p.coverImage.src} alt="" loading={lead ? "eager" : "lazy"} fetchPriority={lead ? "high" : undefined} width={p.coverImage.width} height={p.coverImage.height} />
        </span>
      )}
      <div className="ins-text">
        {tender ? (
          <span className="ins-kicker ins-tender-kicker" data-tender-status={tender.status}>
            <span className="ins-tender-kicker-type">Tender · {tenderStatusLabel(tender.status)}</span>
            <span aria-hidden="true"> · </span>
            <span>{tender.category}</span>
          </span>
        ) : (
          <span className="ins-kicker">{p.topic}</span>
        )}
        <h2><Link href={`/blog/${p.slug}`}>{p.title}</Link></h2>
        {tender ? (
          <p className="ins-tender-meta" data-tender-status={tender.status} title={tenderLine}>
            <span>{tender.country}</span>
            <span aria-hidden="true"> · </span>
            <time dateTime={tender.deadline}>{tender.status === "open" ? "Closes" : "Deadline"} {shortDate(tender.deadline)}</time>
            <span aria-hidden="true"> · </span>
            <span className="ins-tender-status">{tenderStatusLabel(tender.status)}</span>
          </p>
        ) : (
          <time className="ins-date" dateTime={p.date}>{shortDate(p.date)}</time>
        )}
      </div>
    </article>
  );
}

export function ArticleFeed({
  posts,
  topic = "All",
  query = "",
  country = "",
  status = "",
  page,
  basePath = "/blog",
  hideHeading = false,
  showNewsletter = true,
  now = new Date(),
}: {
  posts: FeedPost[];
  topic?: QueryValue;
  query?: QueryValue;
  country?: QueryValue;
  status?: QueryValue;
  page?: QueryValue;
  basePath?: FeedBasePath;
  hideHeading?: boolean;
  showNewsletter?: boolean;
  now?: Date;
}) {
  const filter = normalizeArticleFeedParams({ topic, q: query, country, status });
  // Search and topics always cover the whole library; pagination only splits the result.
  const tenders = filter.topic === TENDERS_TOPIC;
  const currentPosts = posts.map((post) => post.tender
    ? { ...post, tender: { ...post.tender, status: effectiveTenderStatus(post.tender, now) } }
    : post);
  const tenderPosts = tenders ? currentPosts.filter((p) => p.kind === "tender" && p.tender) : [];
  const tenderOptions = tenders ? tenderBucketOptions(tenderPosts) : undefined;
  const countries = tenderOptions?.countries ?? [];
  const activeCountry = filter.country
    ? countries.find((option) => option.toLowerCase() === filter.country.toLowerCase()) ?? ""
    : "";
  const activeFilter = { ...filter, country: activeCountry };
  const matches = (tenders ? tenderPosts : currentPosts)
    .filter((p) => tenders || (p.inFeed !== false && (!p.tender || p.tender.status === "open")))
    .filter((p) =>
      (filter.topic === "All" || tenders || p.topic === filter.topic) &&
      (!activeCountry || p.tender?.country.toLowerCase() === activeCountry.toLowerCase()) &&
      (!filter.status || p.tender?.status === filter.status) &&
      `${p.title} ${p.excerpt} ${p.topic} ${p.tender?.buyer ?? ""} ${p.tender?.country ?? ""}`
        .toLowerCase()
        .includes(filter.query.toLowerCase()));
  if (tenders) {
    matches.sort((a, b) => {
      const rank = tenderStatusRank(a.tender?.status) - tenderStatusRank(b.tender?.status);
      return rank || b.date.localeCompare(a.date) || a.title.localeCompare(b.title);
    });
  }
  const pages = feedPageCount(matches.length);
  const current = normalizeFeedPage(page, pages);
  const shown = feedPageSlice(matches, current);
  // Page 1 steps down: one lead, two large, three medium, then text rows. Later pages are medium cards.
  const first = current === 1;
  const lead = first && (!tenders || shown[0]?.tender?.status === "open") ? shown[0] : undefined;
  const half = first ? shown.slice(lead ? 1 : 0, 3) : [];
  const third = first ? shown.slice(3, 6) : shown;
  const archive = first ? shown.slice(6) : [];

  return (
    <div className="ins-lib">
      <section aria-label="Articles" className="editorial-feed ins-wrap">
        {!hideHeading && <h1 className="sr-only">{filter.topic === "All" ? "Procurement articles" : filter.topic}</h1>}
        {filter.query && <p className="ins-results">{matches.length} results for “{filter.query}”</p>}
        {tenders && (
          <TenderFilterBar
            countries={countries}
            country={activeCountry}
            status={filter.status}
            query={filter.query}
            basePath={basePath}
          />
        )}
        {lead && card(lead, true)}
        {half.length > 0 && <div className="ins-tier ins-half">{half.map((p) => card(p))}</div>}
        {third.length > 0 && <div className="ins-tier ins-third">{third.map((p) => card(p))}</div>}
        {showNewsletter && (shown.length > 0 || tenders) && (
          <div id="newsletter" className="ins-newsletter">
            <NewsletterSignup tenderOptions={tenderOptions} />
          </div>
        )}
        {archive.length > 0 && (
          <>
            <p className="ins-more">More from SR Insight</p>
            <div className="ins-archive">{archive.map((p) => card(p))}</div>
          </>
        )}
        {!matches.length && (
          <p className="ins-empty">
            {tenders
              ? tenderPosts.length === 0
                ? "No tender notices published yet."
                : activeCountry || filter.status || filter.query
                  ? "No tender notices match these filters."
                  : "No tender notices published yet."
              : "No matching articles."}{" "}
            {tenders && tenderPosts.length > 0
              ? <Link href={feedHref({ topic: TENDERS_TOPIC, query: filter.query }, basePath)}>See all tenders</Link>
              : <Link href={basePath}>See all articles</Link>}
          </p>
        )}
        {pages > 1 && (
          <nav aria-label="Article pages" className="editorial-pager">
            {/* Plain links: a full load starts the new page at the top, for keyboard users too. */}
            {current > 1 && <a href={feedHref({ ...activeFilter, page: current - 1 }, basePath)} rel="prev">Previous</a>}
            <span>Page {current} of {pages}</span>
            {current < pages && <a href={feedHref({ ...activeFilter, page: current + 1 }, basePath)} rel="next">Next</a>}
          </nav>
        )}
      </section>
    </div>
  );
}
