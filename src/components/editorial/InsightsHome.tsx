import { ArrowRight } from "lucide-react";
import { InsightToolbar } from "@/components/blog/InsightToolbar";
import { ArticleFeed } from "@/components/editorial/ArticleFeed";
import { NewsletterSignup } from "@/components/editorial/NewsletterSignup";
import { feedLibraryPosts } from "@/data/blog";
import { toFeedPost } from "@/lib/feed-post";
import { tenderBucketOptions } from "@/lib/tender-buckets";
import { TENDERS_TOPIC } from "@/lib/topics";

export function InsightsHome({
  topic = "All",
  query = "",
  country = "",
  status = "",
  page,
}: {
  topic?: string;
  query?: string;
  country?: string;
  status?: string;
  page?: string | string[];
} = {}) {
  const posts = feedLibraryPosts.map(toFeedPost);
  const bucketOptions = topic === TENDERS_TOPIC ? tenderBucketOptions(posts) : undefined;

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
          </div>
        </div>
      </section>

      <InsightToolbar topic={topic} query={query} basePath="/" />
      <ArticleFeed
        posts={posts}
        topic={topic}
        query={query}
        country={country}
        status={status}
        page={page}
        basePath="/"
        hideHeading
        showNewsletter={false}
      />

      <div className="ins-wrap ins-home-subscribe-in">
        <div id="newsletter" className="ins-newsletter">
          <NewsletterSignup tenderOptions={bucketOptions} />
        </div>
      </div>
    </div>
  );
}
