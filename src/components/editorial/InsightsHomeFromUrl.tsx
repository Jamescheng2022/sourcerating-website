"use client";

import { useSearchParams } from "next/navigation";
import { InsightsHome } from "@/components/editorial/InsightsHome";
import { normalizeArticleFeedParams } from "@/lib/article-feed-params";

// Static export fallback: the same home library reads its query string in the
// browser, while the prerendered fallback stays complete for crawlers.
export function InsightsHomeFromUrl() {
  const params = useSearchParams();
  const filter = normalizeArticleFeedParams({
    q: params.getAll("q"),
    topic: params.getAll("topic"),
    country: params.getAll("country"),
    status: params.getAll("status"),
  });
  return <InsightsHome {...filter} page={params.get("page") ?? undefined} />;
}
