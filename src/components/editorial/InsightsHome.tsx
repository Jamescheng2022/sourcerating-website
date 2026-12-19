import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ArticleFeed } from "@/components/editorial/ArticleFeed";
import { indexableBlogPosts } from "@/data/blog";
import { toFeedPost } from "@/lib/feed-post";
import { topics } from "@/lib/topics";

export function InsightsHome() {
  const latestPosts = indexableBlogPosts.slice(0, 6).map(toFeedPost);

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
        <ArticleFeed posts={latestPosts} page="1" hideHeading />
      </section>
    </div>
  );
}
