import { Suspense } from "react";
import { indexableBlogPosts } from "@/data/blog";
import { InsightsHome } from "@/components/editorial/InsightsHome";
import { InsightsHomeFromUrl } from "@/components/editorial/InsightsHomeFromUrl";
import { feedHref, feedPageCount, normalizeArticleFeedParams, normalizeFeedPage, type FeedSearchParams } from "@/lib/article-feed-params";
import { generatePageMetadata } from "@/lib/metadata";
import { STUDIO_PREVIEW_BUILD } from "@/lib/studio/seo";

type Props = { searchParams: Promise<FeedSearchParams> };

const STATIC_EXPORT = process.env.STUDIO_STATIC_EXPORT === "true" || process.env.SITE_PRODUCTION_EXPORT === "true";
const readParams = async (searchParams: Props["searchParams"]): Promise<FeedSearchParams> => (STATIC_EXPORT ? {} : await searchParams);

export async function generateMetadata({ searchParams }: Props) {
  const params = await readParams(searchParams);
  const filter = normalizeArticleFeedParams(params);
  const library = !filter.query && filter.topic === "All";
  const page = library ? normalizeFeedPage(params.page, feedPageCount(indexableBlogPosts.length)) : 1;
  return {
    ...generatePageMetadata({
      title: "SR Insight: Industrial sourcing, inspection and supplier-risk guides",
      description: "Practical buyer-side guides for supplier verification, factory audits, pre-shipment inspection, quality documents, payments and cross-border sourcing.",
      path: feedHref({ page }, "/"),
    }),
    robots: { index: !STUDIO_PREVIEW_BUILD && library, follow: !STUDIO_PREVIEW_BUILD },
  };
}

export default async function HomePage({ searchParams }: Props) {
  if (STATIC_EXPORT) {
    return <Suspense fallback={<InsightsHome />}><InsightsHomeFromUrl /></Suspense>;
  }
  const params = await readParams(searchParams);
  const filter = normalizeArticleFeedParams(params);
  return <InsightsHome {...filter} page={params.page} />;
}
