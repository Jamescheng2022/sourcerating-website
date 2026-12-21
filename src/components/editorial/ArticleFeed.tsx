import Link from "next/link";
import { NewsletterSignup } from "@/components/editorial/NewsletterSignup";
import { TenderFilterBar } from "@/components/editorial/TenderFilterBar";
import type { FeedPost } from "@/lib/feed-post";
import { feedHref, feedPageCount, feedPageSlice, normalizeArticleFeedParams, normalizeFeedPage, type FeedBasePath, type QueryValue } from "@/lib/article-feed-params";
import { tenderBucketOptions } from "@/lib/tender-buckets";
import {
  effectiveTenderStatus,
  isExternalTenderSource,
  tenderDeadlineLabel,
  tenderSourceKey,
  tenderSourceShortLabel,
  tenderStatusLabel,
  tenderStatusRank,
  type TenderMeta,
} from "@/lib/tenders";
import { TENDERS_TOPIC } from "@/lib/topics";

const shortDate = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

// Verified local photographs used only as a fallback rotation when two adjacent
// tender rows would otherwise display the same thumbnail image.
const TENDER_COVER_FALLBACK_POOL = [
  { src: "/images/blog/due-diligence-factory-workshop-machinery-desktop.webp", width: 960, height: 540 },
  { src: "/images/blog/bolted-joint-bridge-structural-steel-desktop.jpg", width: 1200, height: 800 },
  { src: "/images/blog/calibration-photo-20261031-calibration-lab-desktop.jpg", width: 1200, height: 900 },
  { src: "/images/blog/machinery-fat-plc-enclosure-wiring-desktop.jpg", width: 1200, height: 800 },
  { src: "/images/blog/hdg-structural-steel-finished-zinc-coating-desktop.jpg", width: 1200, height: 800 },
  { src: "/images/blog/nnn-cad-engineering-drawing-desktop.webp", width: 960, height: 640 },
  { src: "/images/blog/coc-mill-sheet-steel-coils-desktop.jpg", width: 960, height: 720 },
  { src: "/images/blog/origin-transformation-stator-winding-desktop.webp", width: 1200, height: 800 },
  { src: "/images/blog/valve-forging-itp-ball-valve-pump-station-desktop.webp", width: 960, height: 540 },
  { src: "/images/blog/bonded-logistics-warehouse-forklift-staging-desktop.jpg", width: 1200, height: 800 },
  { src: "/images/blog/ddp-importer-record-port-crane-desktop.jpg", width: 1200, height: 800 },
];

function categoryFallbackCover(tender: TenderMeta, avoidSrc?: string) {
  const hay = `${tender.category} ${tender.title}`.toLowerCase();
  const preferredIdx =
    /(electrical|power|energy|transformer|wiring|grid|substation)/.test(hay) ? 3
    : /(steel|bridge|galvaniz|rebar|structural)/.test(hay) ? 1
    : /(lab|diagnostic|medical|calibration|inspection|testing)/.test(hay) ? 2
    : /(architect|design|cad|drawing|engineering)/.test(hay) ? 5
    : /(bitumen|asphalt|material|road|coil|cement)/.test(hay) ? 6
    : /(water|dam|flood|pump|valve|hydraulic)/.test(hay) ? 8
    : /(port|crane|marine|freight|logistics|container|cargo)/.test(hay) ? 10
    : /(school|building|construct|civil|rehab)/.test(hay) ? 4
    : 0;
  for (let offset = 0; offset < TENDER_COVER_FALLBACK_POOL.length; offset++) {
    const candidate = TENDER_COVER_FALLBACK_POOL[(preferredIdx + offset) % TENDER_COVER_FALLBACK_POOL.length];
    if (candidate.src !== avoidSrc) return candidate;
  }
  return TENDER_COVER_FALLBACK_POOL[0];
}

function resolveTenderRowCover(post: FeedPost, prevSrc?: string) {
  const current = post.coverImage;
  if (current?.src && current.src !== prevSrc) return current;
  return post.tender ? categoryFallbackCover(post.tender, prevSrc) : current;
}

// Compact structured row used only in the dedicated Tenders radar view.
function tenderRow(p: FeedPost, now: Date, cover?: { src: string; width: number; height: number }) {
  const tender = p.tender!;
  const sourceLabel = tenderSourceShortLabel(tender);
  const sourceKey = tenderSourceKey(tender);
  const statusText = tenderStatusLabel(tender.status);
  const countdown = tenderDeadlineLabel(tender, now);
  const external = isExternalTenderSource(tender.source_url, `https://www.sourcerating.com/blog/${p.slug}`);
  const tenderLine = `${sourceLabel} · ${tender.country} · Published ${shortDate(tender.publish_date)} · ${tender.status === "open" ? "Closes" : "Deadline"} ${shortDate(tender.deadline)} · ${statusText}`;
  return (
    <article className="editorial-card" key={p.slug} data-tender-row="" data-tender-status={tender.status}>
      {cover && (
        <span className="ins-shot ins-tender-thumb">
          <img src={cover.src} alt="" loading="lazy" width={cover.width} height={cover.height} />
        </span>
      )}
      <div className="ins-text">
        <span className="ins-kicker ins-tender-kicker" data-tender-status={tender.status}>
          <span className="ins-tender-kicker-type">Tender · {statusText}</span>
          <span aria-hidden="true"> · </span>
          <span className="ins-tender-source-chip" data-tender-source={sourceKey}>{sourceLabel}</span>
          <span aria-hidden="true"> · </span>
          <span>{tender.category}</span>
        </span>
        <h2><Link href={`/blog/${p.slug}`}>{p.title}</Link></h2>
        <p className="ins-tender-meta" data-tender-status={tender.status} title={tenderLine}>
          <span className="ins-tender-country">{tender.country}</span>
          <span aria-hidden="true"> · </span>
          <time dateTime={tender.publish_date}>Pub {shortDate(tender.publish_date)}</time>
          <span aria-hidden="true"> · </span>
          <time dateTime={tender.deadline}>{tender.status === "open" ? "Closes" : "Deadline"} {shortDate(tender.deadline)}</time>
          <span aria-hidden="true"> · </span>
          <span className="ins-tender-status">{statusText}</span>
        </p>
      </div>
      <div className="ins-tender-actions">
        <div className="ins-tender-row-badges">
          <span className="ins-tender-badge" data-tender-status={tender.status}>{statusText}</span>
          <span className="ins-tender-countdown" data-tender-status={tender.status}>{countdown}</span>
        </div>
        {external ? (
          <a
            className="ins-tender-ext-link"
            href={tender.source_url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open official ${sourceLabel} notice for ${tender.tender_id}`}
          >
            Official notice <span aria-hidden="true">↗</span>
          </a>
        ) : (
          <span className="ins-tender-ext-local">Local sample</span>
        )}
      </div>
    </article>
  );
}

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
  // Page 1 steps down in the editorial library: one lead, two large, three medium, then text rows.
  // The Tenders radar view instead renders a compact, deduplicated structured list.
  const first = current === 1;
  const lead = !tenders && first ? shown[0] : undefined;
  const half = !tenders && first ? shown.slice(lead ? 1 : 0, 3) : [];
  const third = !tenders && first ? shown.slice(3, 6) : !tenders ? shown : [];
  const archive = !tenders && first ? shown.slice(6) : [];
  const tenderCovers: Array<{ src: string; width: number; height: number } | undefined> = [];
  if (tenders) {
    let prevSrc: string | undefined;
    for (const post of shown) {
      const resolved = resolveTenderRowCover(post, prevSrc);
      tenderCovers.push(resolved);
      prevSrc = resolved?.src;
    }
  }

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
        {tenders && shown.length > 0 && (
          <div className="ins-tender-list" data-tender-list="">
            {shown.map((p, index) => tenderRow(p, now, tenderCovers[index]))}
          </div>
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
