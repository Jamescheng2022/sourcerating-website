// "/" is the SR Insight home. The full paginated library stays at /blog and
// SR Studio stays available at /studio/en/v2 (plus /studio and localized v2 routes).
// Old search and topic links on "/" are redirected to /blog.
import { InsightsHome } from "@/components/editorial/InsightsHome";
import { generatePageMetadata } from "@/lib/metadata";
import { STUDIO_PREVIEW_BUILD } from "@/lib/studio/seo";

export const metadata = generatePageMetadata({
  title: "SR Insight: Industrial sourcing, inspection and supplier-risk guides",
  description: "Practical buyer-side guides for supplier verification, factory audits, pre-shipment inspection, quality documents, payments and cross-border sourcing.",
  path: "/",
  noIndex: STUDIO_PREVIEW_BUILD,
});

export default function HomePage() {
  return <InsightsHome />;
}
