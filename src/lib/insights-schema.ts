import rawBlueprint from "@/content/blog/insights-phase1.json";
import type { BlogPost as RawBlogPost, BlogPostBlock } from "@/content/blog/legacy-posts";
import { validateTenderMeta, type TenderMeta } from "@/lib/tenders";

export const INSIGHT_TOPICS = [
  "Supplier & Factory",
  "Production & Products",
  "Quality & Inspection",
  "Pricing & Negotiation",
  "Packaging & Logistics",
  "Policy & Customs",
  "Contracts & Payment",
  "Markets",
] as const;

export type InsightTopic = (typeof INSIGHT_TOPICS)[number];
export const INSIGHT_KINDS = ["guide", "news", "tender"] as const;
export type InsightKind = (typeof INSIGHT_KINDS)[number];
export type InsightFormat = "buyer-guide" | "field-note" | "checklist" | "playbook" | "case-note";
export type InsightTier = "A" | "B" | "C";
export type InsightCtaType = "factory-audit" | "inspection" | "risk-screen" | "quote";

export interface InsightCta {
  type: InsightCtaType;
  heading: string;
  body: string;
  label: string;
  href: string;
  secondaryLabel?: string;
  secondaryHref?: string;
}

export interface InsightCoverImage {
  src: string;
  mobileSrc: string;
  mobileWidth: number;
  mobileHeight: number;
  width: number;
  height: number;
  alt: string;
  caption: string;
}

export interface InsightPost extends Omit<RawBlogPost, "category" | "date" | "dateModified" | "readTime" | "coverImage" | "articleBody" | "photoSections" | "sections" | "ctaHeading" | "ctaBody" | "ctaLabel" | "insights"> {
  category: InsightTopic;
  topic: InsightTopic;
  kind: InsightKind;
  archived: boolean;
  format: InsightFormat;
  tier: InsightTier;
  originalCategory: string;
  date: string;
  dateModified: string;
  readTime: string;
  author: string;
  language: "en";
  canonicalPath: string;
  status: "published" | "noindex";
  indexable: boolean;
  inFeed: boolean;
  inSitemap: boolean;
  coverImage: InsightCoverImage;
  articleBody: BlogPostBlock[];
  photoSections: [];
  sections: [];
  cta?: InsightCta;
  tender?: TenderMeta;
}

interface BlueprintArticle {
  slug: string;
  topic: InsightTopic;
  kind?: InsightKind;
  archived?: boolean;
  format: InsightFormat;
  tier: InsightTier;
  originalCategory: string;
  date: string;
  dateModified: string;
  readTime: string;
  author: string;
  language: "en";
  canonicalPath: string;
  status: "published" | "noindex";
  indexable: boolean;
  inFeed: boolean;
  inSitemap: boolean;
  mobileCover: { src: string; width: number; height: number };
  cta: InsightCta | null;
  tender?: TenderMeta;
}

interface BlueprintFile {
  schemaVersion: number;
  migration: string;
  articles: BlueprintArticle[];
}

const blueprint = rawBlueprint as unknown as BlueprintFile;
const bySlug = new Map(blueprint.articles.map((article) => [article.slug, article]));

function blocksFromSections(post: RawBlogPost): BlogPostBlock[] {
  const blocks: BlogPostBlock[] = [];
  const photos = post.photoSections ?? [];
  post.sections.forEach((section, index) => {
    blocks.push({ type: "heading", text: section.heading });
    if (section.body) blocks.push({ type: "paragraph", text: section.body });
    if (section.bullets?.length) blocks.push({ type: "list", ordered: false, items: section.bullets });
    if (section.callout) {
      blocks.push({
        type: "callout",
        label: section.callout.label,
        text: section.callout.text,
        tone: section.callout.tone,
      });
    }
    for (const photo of photos.filter((item) => item.after === index)) {
      blocks.push({
        type: "illustration",
        src: photo.src,
        width: photo.width,
        height: photo.height,
        alt: photo.alt,
        caption: photo.caption,
      });
    }
  });
  return blocks;
}

function normalizeBody(post: RawBlogPost): BlogPostBlock[] {
  const blocks = [...(post.articleBody ?? [])];
  if (post.sections?.length) blocks.push(...blocksFromSections(post));
  if (!blocks.length) throw new Error(`insights-schema: ${post.slug} has no article body`);
  return blocks;
}

export function applyInsightsSchema(post: RawBlogPost): InsightPost {
  const article = bySlug.get(post.slug);
  if (!article) throw new Error(`insights-schema: no Phase 1 migration record for ${post.slug}`);
  if (!post.coverImage?.src) throw new Error(`insights-schema: ${post.slug} has no cover image`);
  if (!INSIGHT_TOPICS.includes(article.topic)) throw new Error(`insights-schema: invalid topic for ${post.slug}`);
  if (article.canonicalPath !== `/blog/${post.slug}`) throw new Error(`insights-schema: invalid canonical for ${post.slug}`);
  const kind = article.kind ?? post.insights?.kind ?? "guide";
  if (!INSIGHT_KINDS.includes(kind)) throw new Error(`insights-schema: invalid kind for ${post.slug}`);
  const archived = article.archived === true || post.insights?.archived === true;
  const tenderSource = article.tender ?? post.tender ?? post.insights?.tender;
  let tender: TenderMeta | undefined;
  if (kind === "tender") {
    if (!tenderSource) throw new Error(`insights-schema: tender ${post.slug} has no tender metadata`);
    try {
      tender = validateTenderMeta(tenderSource);
    } catch (error) {
      throw new Error(`insights-schema: ${post.slug}: ${error instanceof Error ? error.message : String(error)}`);
    }
    if (tender.title !== post.title) throw new Error(`insights-schema: tender title mismatch for ${post.slug}`);
    if (tender.publish_date !== article.date) throw new Error(`insights-schema: tender publish_date mismatch for ${post.slug}`);
    if (tender.status === "open") {
      if (article.tier === "C" || !article.indexable || !article.inFeed || !article.inSitemap || !article.cta) {
        throw new Error(`insights-schema: open tender ${post.slug} must be indexable with a CTA`);
      }
      if (archived) throw new Error(`insights-schema: open tender ${post.slug} cannot be archived`);
    } else {
      if (article.tier !== "C" || article.indexable || article.inFeed || article.inSitemap || article.cta) {
        throw new Error(`insights-schema: closed/archived tender ${post.slug} must be noindex and unlisted`);
      }
      if (!archived) throw new Error(`insights-schema: closed/archived tender ${post.slug} must be marked archived`);
    }
  } else if (tenderSource) {
    throw new Error(`insights-schema: ${post.slug} has tender metadata without kind "tender"`);
  }
  if (article.tier === "C" && (article.indexable || article.inFeed || article.inSitemap || article.cta)) {
    throw new Error(`insights-schema: C-tier ${post.slug} must be noindex and unlisted`);
  }
  if (article.tier !== "C" && !archived && (!article.indexable || !article.inFeed || !article.inSitemap || !article.cta)) {
    throw new Error(`insights-schema: ${post.slug} must be indexable with a CTA`);
  }
  if (archived && article.cta) throw new Error(`insights-schema: archived ${post.slug} must not carry a strong CTA`);
  const normalizedSource = { ...post };
  delete normalizedSource.ctaHeading;
  delete normalizedSource.ctaBody;
  delete normalizedSource.ctaLabel;
  delete normalizedSource.insights;

  return {
    ...normalizedSource,
    category: article.topic,
    topic: article.topic,
    kind,
    archived,
    format: article.format,
    tier: article.tier,
    originalCategory: article.originalCategory,
    date: article.date,
    dateModified: article.dateModified,
    readTime: article.readTime,
    author: article.author,
    language: article.language,
    canonicalPath: article.canonicalPath,
    status: article.status,
    indexable: article.indexable,
    inFeed: article.inFeed,
    inSitemap: article.inSitemap,
    coverImage: {
      ...post.coverImage,
      mobileSrc: article.mobileCover.src,
      mobileWidth: article.mobileCover.width,
      mobileHeight: article.mobileCover.height,
    },
    articleBody: normalizeBody(post),
    photoSections: [],
    sections: [],
    ...(article.cta ? { cta: article.cta } : {}),
    ...(tender ? { tender } : {}),
  };
}
