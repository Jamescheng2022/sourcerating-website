"use client";
import { useSearchParams } from "next/navigation";
import { InsightToolbar } from "@/components/blog/InsightToolbar";
import { ArticleFeed } from "@/components/editorial/ArticleFeed";
import { normalizeArticleFeedParams } from "@/lib/article-feed-params";
import type { FeedPost } from "@/lib/feed-post";

type Filter = { topic: string; query: string; page?: string };

// Static hosting only (Cloudflare Pages export): there is no server to read the
// query string, so the same toolbar and feed are filtered in the browser.
export function BlogLibrary({ posts, topic, query, page }: { posts: FeedPost[] } & Filter) {
  return <><InsightToolbar topic={topic} query={query} /><ArticleFeed posts={posts} topic={topic} query={query} page={page} /></>;
}

export function BlogLibraryFromUrl({ posts }: { posts: FeedPost[] }) {
  const params = useSearchParams();
  const filter = normalizeArticleFeedParams({ q: params.getAll("q"), topic: params.getAll("topic") });
  return <BlogLibrary posts={posts} {...filter} page={params.get("page") ?? undefined} />;
}
