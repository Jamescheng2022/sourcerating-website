import { Suspense } from "react";
import { blogPosts } from "@/data/blog";
import { ArticleFeed } from "@/components/editorial/ArticleFeed";
import { BlogLibrary, BlogLibraryFromUrl } from "@/components/editorial/BlogLibrary";
import { InsightToolbar } from "@/components/blog/InsightToolbar";
import { generatePageMetadata } from "@/lib/metadata";
import { toFeedPost } from "@/lib/feed-post";
import { normalizeArticleFeedParams, type FeedSearchParams } from "@/lib/article-feed-params";

type Props = { searchParams: Promise<FeedSearchParams> };

// The static export (Cloudflare Pages) must not touch searchParams on the server.
const STATIC_EXPORT = process.env.STUDIO_STATIC_EXPORT === "true";
const readFilter = async (searchParams: Props["searchParams"]) => normalizeArticleFeedParams(STATIC_EXPORT ? {} : await searchParams);

export async function generateMetadata({ searchParams }: Props) {
  const filter = await readFilter(searchParams);
  return {
    ...generatePageMetadata({title:"SR Insight: procurement articles",description:"Independent reporting and practical perspectives on industrial sourcing, quality, logistics and global procurement.",path:"/blog"}),
    robots: { index: !filter.query && filter.topic === "All", follow: true },
  };
}

export default async function BlogPage({ searchParams }: Props) {
  if (STATIC_EXPORT) {
    const posts = blogPosts.map(toFeedPost);
    return <Suspense fallback={<BlogLibrary posts={posts} topic="All" query="" />}><BlogLibraryFromUrl posts={posts} /></Suspense>;
  }
  const filter = await readFilter(searchParams);
  return <><InsightToolbar {...filter} /><ArticleFeed posts={blogPosts} {...filter} /></>;
}
