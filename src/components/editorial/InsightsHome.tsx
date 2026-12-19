import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { ArticleFeed } from "@/components/editorial/ArticleFeed";
import { indexableBlogPosts } from "@/data/blog";
import { toFeedPost } from "@/lib/feed-post";
import { topics } from "@/lib/topics";

export function InsightsHome() {
  const latest = indexableBlogPosts[0];
  const latestPosts = indexableBlogPosts.slice(0, 6).map(toFeedPost);

  return (
    <div className="ins-home">
      <section className="ins-home-hero">
        <div className="ins-wrap ins-home-hero-in">
          <div className="ins-home-hero-copy">
            <p className="ins-kicker">SR Insight</p>
            <h1>Practical buyer guides for industrial sourcing, inspection and supplier risk.</h1>
            <p className="ins-home-deck">
              Field notes for overseas buyers working with Chinese and Southeast Asian manufacturers: verify the supplier, inspect the lot, control the documents and release the shipment with evidence.
            </p>
            {latest ? (
              <p className="ins-home-latest">
                <span>Latest guide</span>
                <Link href={`/blog/${latest.slug}`}>
                  {latest.title}
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </p>
            ) : null}
            <div className="ins-home-actions">
              <Link href="/blog" className="ins-btn">
                Browse all buyer guides
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link href="/risk-screen" className="ins-btn ins-btn-quiet">
                <ShieldCheck size={16} aria-hidden="true" />
                Run a free risk screen
              </Link>
              <Link href="/contact" className="ins-home-link">
                Ask about a supplier
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>
          <aside className="ins-home-topics-card" aria-label="Browse SR Insight by topic">
            <p className="ins-kicker">Explore by topic</p>
            <div className="ins-home-topics">
              {topics.slice(1).map((topic) => (
                <Link key={topic} href={`/blog?topic=${encodeURIComponent(topic)}`}>
                  {topic}
                </Link>
              ))}
            </div>
            <p className="ins-home-topics-note">
              Eight practical topics across supplier verification, inspection, documents, freight and payments.
            </p>
            <p className="ins-home-topics-subscribe">
              <a href="#newsletter">
                Get new guides by email
                <ArrowRight size={14} aria-hidden="true" />
              </a>
            </p>
          </aside>
        </div>
      </section>

      <section className="ins-home-guides" aria-labelledby="ins-home-guides-title">
        <div className="ins-wrap ins-home-section-head">
          <div>
            <p className="ins-kicker">Latest practical guides</p>
            <h2 id="ins-home-guides-title">Start with the decision in front of you</h2>
          </div>
          <Link href="/blog" className="ins-home-all">
            View all {indexableBlogPosts.length} guides
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
        <ArticleFeed posts={latestPosts} page="1" hideHeading />
      </section>

      <section className="ins-home-conversion" aria-labelledby="ins-home-conversion-title">
        <div className="ins-wrap ins-home-conversion-in">
          <div>
            <p className="ins-kicker">Next step</p>
            <h2 id="ins-home-conversion-title">Have a supplier or shipment to check?</h2>
            <p>
              Start with one supplier and one concrete concern. We will help frame the evidence to request before payment, production release or shipment.
            </p>
          </div>
          <div className="ins-home-actions">
            <Link href="/risk-screen" className="ins-btn">
              Start a free risk screen
            </Link>
            <Link href="/contact" className="ins-btn ins-btn-quiet">
              Request a supplier check
            </Link>
            {/* A full page load keeps SR Studio's document styles isolated from SR Insight. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/studio/en/v2" className="ins-home-studio">
              Explore SR Studio
              <ArrowRight size={15} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
