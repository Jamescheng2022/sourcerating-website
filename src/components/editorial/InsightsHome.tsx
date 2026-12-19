import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { InsightToolbar } from "@/components/blog/InsightToolbar";
import { ArticleFeed } from "@/components/editorial/ArticleFeed";
import { NewsletterSignup } from "@/components/editorial/NewsletterSignup";
import { indexableBlogPosts } from "@/data/blog";
import { toFeedPost } from "@/lib/feed-post";

export function InsightsHome({
  topic = "All",
  query = "",
  page,
}: {
  topic?: string;
  query?: string;
  page?: string | string[];
} = {}) {
  const posts = indexableBlogPosts.map(toFeedPost);

  return (
    <div className="ins-home">
      <section className="ins-home-masthead">
        <div className="ins-wrap ins-home-masthead-in">
          <h1>Practical buyer guides for industrial sourcing, inspection and supplier risk.</h1>
          <div className="ins-home-actions">
            <a href="#newsletter" className="ins-home-link">
              Subscribe to new guides
              <ArrowRight size={14} aria-hidden="true" />
            </a>
            <Link href="/contact" className="ins-home-link">
              Ask about a supplier
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
            {/* A full page load keeps SR Studio's document styles isolated from SR Insight. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/studio/en/v2" className="ins-home-link">
              SR Studio
              <ArrowRight size={14} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      <InsightToolbar topic={topic} query={query} basePath="/" />
      <ArticleFeed posts={posts} topic={topic} query={query} page={page} basePath="/" hideHeading showNewsletter={false} />

      <div className="ins-wrap ins-home-subscribe-in">
        <div id="newsletter" className="ins-newsletter"><NewsletterSignup /></div>
      </div>
    </div>
  );
}
