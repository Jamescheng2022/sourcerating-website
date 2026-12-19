import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { NewsletterSignup } from "@/components/editorial/NewsletterSignup";
import { indexableBlogPosts } from "@/data/blog";
import { topics } from "@/lib/topics";

const shortDate = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

export function InsightsHome() {
  const latest = indexableBlogPosts.slice(0, 6);
  const lead = latest[0];
  const rest = latest.slice(1);

  return (
    <div className="ins-home">
      <section className="ins-home-hero">
        <div className="ins-wrap ins-home-hero-in">
          <div className="ins-home-hero-copy">
            <h1>Practical buyer guides for industrial sourcing, inspection and supplier risk.</h1>
            <div className="ins-home-actions">
              <a href="#newsletter" className="ins-btn">
                Subscribe to new guides
                <ArrowRight size={16} aria-hidden="true" />
              </a>
              <Link href="/contact" className="ins-home-link">
                Ask about a supplier
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
              {/* A full page load keeps SR Studio's document styles isolated from SR Insight. */}
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a href="/studio/en/v2" className="ins-home-link">
                SR Studio
                <ArrowRight size={15} aria-hidden="true" />
              </a>
            </div>
          </div>
          <aside className="ins-home-topics-card" aria-label="Browse SR Insight by topic">
            <p className="ins-kicker">Topics</p>
            <div className="ins-home-topics">
              {topics.slice(1).map((topic) => (
                <Link key={topic} href={`/blog?topic=${encodeURIComponent(topic)}`}>
                  {topic}
                </Link>
              ))}
            </div>
          </aside>
        </div>
      </section>

      <section className="ins-home-guides" aria-labelledby="ins-home-guides-title">
        <div className="ins-wrap ins-home-section-head">
          <h2 id="ins-home-guides-title">Latest guides</h2>
          <Link href="/blog" className="ins-home-all">
            All {indexableBlogPosts.length} guides
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
        <div className="ins-wrap ins-front-wrap">
          <div className="ins-front">
            {lead ? (
              <article className="ins-front-lead">
                <Link href={`/blog/${lead.slug}`} className="ins-front-lead-media" tabIndex={-1} aria-hidden="true">
                  <Image src={lead.coverImage.src} alt="" loading="lazy" width={lead.coverImage.width} height={lead.coverImage.height} sizes="(max-width: 899px) 100vw, 620px" />
                </Link>
                <div className="ins-front-lead-copy">
                  <span className="ins-kicker">{lead.topic}</span>
                  <h3><Link href={`/blog/${lead.slug}`}>{lead.title}</Link></h3>
                  <time className="ins-date" dateTime={lead.date}>{shortDate(lead.date)}</time>
                </div>
              </article>
            ) : null}
            {rest.length > 0 ? (
              <div className="ins-front-list">
                {rest.map((post) => (
                  <article key={post.slug} className="ins-front-row">
                    <div className="ins-front-row-meta">
                      <span className="ins-kicker">{post.topic}</span>
                      <time className="ins-date" dateTime={post.date}>{shortDate(post.date)}</time>
                    </div>
                    <h3><Link href={`/blog/${post.slug}`}>{post.title}</Link></h3>
                  </article>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <div className="ins-wrap ins-home-subscribe-in">
        <div id="newsletter" className="ins-newsletter"><NewsletterSignup /></div>
      </div>
    </div>
  );
}
