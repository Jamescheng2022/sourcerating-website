import type { InsightCta, InsightKind, InsightPost, InsightTopic } from "@/lib/insights-schema";

export const INSIGHT_SLOT_PLACEMENTS = ["inline", "footer", "aside"] as const;
export const MAX_INSIGHT_SLOTS = 3;

export type InsightSlotPlacement = (typeof INSIGHT_SLOT_PLACEMENTS)[number];

export interface InsightSlotSpec {
  placement: InsightSlotPlacement;
  kind: InsightKind;
  topic: InsightTopic;
  cta?: InsightCta;
  archived: boolean;
}

export interface InsightSlotPlan {
  slots: InsightSlotSpec[];
  inlineAfterBlock: number | null;
}

/** Studio links are full page loads so Studio document styles never carry back to Insights. */
export function insightStudioHref(kind: InsightKind, placement: InsightSlotPlacement, topic?: string): string {
  const params = [`from=${kind}`, `slot=${placement}`];
  if (topic) params.push(`topic=${encodeURIComponent(topic)}`);
  return `/studio/en/v2?${params.join("&")}`;
}

/** Pick a quiet inline link after the second body paragraph, when one exists. */
export function inlineSlotAfterBlock(blocks: InsightPost["articleBody"]): number | null {
  const paragraphs = blocks.flatMap((block, index) => (block.type === "paragraph" ? [index] : []));
  if (paragraphs.length < 2) return null;
  return paragraphs[1];
}

/**
 * Each published article can have at most three complementary slots:
 * inline guide/news link, one supplementary aside card, and the footer Studio
 * route. Tender bodies never get an inline promotion; archived or C-tier
 * articles get no promotional slots.
 */
export function planInsightSlots(
  post: Pick<InsightPost, "kind" | "topic" | "tier" | "cta" | "articleBody" | "archived">,
): InsightSlotPlan {
  if (post.tier === "C" || post.archived) return { slots: [], inlineAfterBlock: null };

  const slots: InsightSlotSpec[] = [];
  let inlineAfterBlock: number | null = null;

  if (post.kind !== "tender") {
    inlineAfterBlock = inlineSlotAfterBlock(post.articleBody);
    if (inlineAfterBlock !== null) {
      slots.push({ placement: "inline", kind: post.kind, topic: post.topic, archived: false });
    }
  }

  slots.push({ placement: "aside", kind: post.kind, topic: post.topic, cta: post.cta, archived: false });
  slots.push({ placement: "footer", kind: post.kind, topic: post.topic, cta: post.cta, archived: false });

  return { slots: slots.slice(0, MAX_INSIGHT_SLOTS), inlineAfterBlock };
}
