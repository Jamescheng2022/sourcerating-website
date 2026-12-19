import { Suspense } from "react";
import { feedLibraryPosts, indexableBlogPosts } from "@/data/blog";
import { ArticleFeed } from "@/components/editorial/ArticleFeed";
import { BlogLibrary, BlogLibraryFromUrl } from "@/components/editorial/BlogLibrary";
import { InsightToolbar } from "@/components/blog/InsightToolbar";
import { generatePageMetadata } from "@/lib/metadata";
import { STUDIO_PREVIEW_BUILD } from "@/lib/studio/seo";
import { toFeedPost } from "@/lib/feed-post";
import { feedHref, feedPageCount, normalizeArticleFeedParams, normalizeFeedPage, type FeedSearchParams } from "@/lib/article-feed-params";

type Props = { searchParams: Promise<FeedSearchParams> };

// The static export (Cloudflare Pages) must not touch searchParams on the server.
const STATIC_EXPORT = process.env.STUDIO_STATIC_EXPORT === "true" || process.env.SITE_PRODUCTION_EXPORT === "true";
const readParams = async (searchParams: Props["searchParams"]): Promise<FeedSearchParams> => (STATIC_EXPORT ? {} : await searchParams);

export async function generateMetadata({ searchParams }: Props) {
  const params = await readParams(searchParams);
  const filter = normalizeArticleFeedParams(params);
  const library = !filter.query && filter.topic === "All";
  // Each unfiltered page is its own canonical; search and topic views point at /blog.
  const page = library ? normalizeFeedPage(params.page, feedPageCount(indexableBlogPosts.length)) : 1;
  return {
    ...generatePageMetadata({title:"SR Insight: procurement articles",description:"Independent reporting and practical perspectives on industrial sourcing, quality, logistics and global procurement.",path:feedHref({ page })}),
    robots: { index: !STUDIO_PREVIEW_BUILD && library, follow: !STUDIO_PREVIEW_BUILD },
  };
}

export default async function BlogPage({ searchParams }: Props) {
  if (STATIC_EXPORT) {
    const posts = feedLibraryPosts.map(toFeedPost);
    return <Suspense fallback={<BlogLibrary posts={posts} topic="All" query="" country="" status="" />}><BlogLibraryFromUrl posts={posts} /></Suspense>;
  }
  const params = await readParams(searchParams);
  const filter = normalizeArticleFeedParams(params);
  return <><InsightToolbar {...filter} /><ArticleFeed posts={feedLibraryPosts} {...filter} page={params.page} /></>;
}
