import type { BlogPost } from "@/data/blog";

/** What the article library needs to list and search a post: never the body. */
export type FeedPost = Pick<BlogPost, "slug" | "title" | "excerpt" | "category" | "date" | "readTime"> & {
  coverImage?: { src: string; width: number; height: number };
};

export function toFeedPost({ slug, title, excerpt, category, date, readTime, coverImage }: BlogPost): FeedPost {
  return {
    slug, title, excerpt, category, date, readTime,
    coverImage: coverImage && { src: coverImage.src, width: coverImage.width, height: coverImage.height },
  };
}
