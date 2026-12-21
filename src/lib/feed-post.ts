import type { InsightPost } from "@/lib/insights-schema";

/** What the article library needs to list and search a post: never the body. */
export type FeedPost = Pick<InsightPost, "slug" | "title" | "excerpt" | "category" | "topic" | "kind" | "tender" | "date" | "readTime" | "inFeed"> & {
  coverImage?: { src: string; width: number; height: number };
};

export function toFeedPost({ slug, title, excerpt, category, topic, kind, tender, date, readTime, inFeed, coverImage }: InsightPost): FeedPost {
  return {
    slug, title, excerpt, category, topic, kind, tender, date, readTime, inFeed,
    coverImage: coverImage && { src: coverImage.src, width: coverImage.width, height: coverImage.height },
  };
}
