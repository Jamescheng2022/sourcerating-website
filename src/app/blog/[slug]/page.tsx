import { createHash } from "node:crypto";
import { NewsletterSignup } from "@/components/editorial/NewsletterSignup";
import { InsightCtaSlot } from "@/components/editorial/InsightCtaSlot";
import { ArticleViews } from "@/components/editorial/ArticleViews";
import { TenderSummaryCard } from "@/components/editorial/TenderSummaryCard";
import { ReadingProgress, ShareBar } from "@/components/insight/ArticleTools";
import { ArticleBody, InlineText } from "@/components/shared/ArticleBody";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Check, Linkedin, ShieldAlert, Youtube } from "lucide-react";
import { notFound } from "next/navigation";
import { blogPosts, getBlogPost } from "@/data/blog";
import { siteConfig } from "@/data/site-config";
import { planInsightSlots } from "@/lib/insight-slots";
import { generatePageMetadata } from "@/lib/metadata";
import { tenderBucketOptions } from "@/lib/tender-buckets";
import { tenderStatusLabel } from "@/lib/tenders";

interface PageProps { params: Promise<{ slug: string }>; }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) return { title: "Guide not found" };
  return generatePageMetadata({
    title: post.seoTitle ?? post.title,
    description: post.excerpt,
    path: `/blog/${post.slug}`,
    noIndex: !post.indexable,
    follow: true,
    // Editorial SVG diagrams are for the article body; tenders omit illustrative stock photos.
    ogImage: post.kind === "tender" || (post.coverImage && /\.(?:svg|avif)$/i.test(post.coverImage.src)) ? undefined : post.coverImage,
  });
}

export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

const OFFICIAL_SOCIAL_ICONS = {
  linkedin: Linkedin,
  youtube: Youtube,
} as const;

const longDate = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) notFound();
  // Exact content revision evidence for publishing readback. The digest covers
  // URLs, table headers/cells, captions and every other serialized post field.
  const publicationSha256 = createHash("sha256").update(JSON.stringify(post)).digest("hex");
  const tenderOptions = post.kind === "tender" && post.tender?.status === "open"
    ? tenderBucketOptions(blogPosts)
    : undefined;

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    dateModified: post.dateModified,
    articleSection: post.topic,
    mainEntityOfPage: `${siteConfig.url}/blog/${post.slug}`,
    author: {
      "@type": "Person",
      name: post.author,
      url: `${siteConfig.url}/about`,
      sameAs: [siteConfig.social.linkedin],
    },
    publisher: { "@type": "Organization", name: siteConfig.name, url: siteConfig.url },
    image: post.kind !== "tender" && post.coverImage ? {
      "@type": "ImageObject",
      url: new URL(post.coverImage.src, siteConfig.url).href,
      width: post.coverImage.width,
      height: post.coverImage.height,
      caption: post.coverImage.caption,
    } : `${siteConfig.url}/brand/og-default.png`,
    ...(post.references ? { citation: post.references.map((reference) => reference.href) } : {}),
  };
  const tender = post.kind === "tender" ? post.tender : undefined;
  const referenceIsoDate = new Date().toISOString().slice(0, 10);
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
      tender
        ? { "@type": "ListItem", position: 2, name: "Tenders", item: `${siteConfig.url}/blog?topic=Tenders` }
        : { "@type": "ListItem", position: 2, name: post.topic, item: `${siteConfig.url}/blog` },
      { "@type": "ListItem", position: 3, name: post.title, item: `${siteConfig.url}/blog/${post.slug}` },
    ],
  };
  const faqSchema = post.faqs
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: post.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: { "@type": "Answer", text: faq.answer },
        })),
      }
    : null;

  const url = `${siteConfig.url}/blog/${post.slug}`;
  const cover = post.coverImage;
  const distinctMobileCover = Boolean(cover.mobileSrc && cover.mobileSrc !== cover.src);
  const slotPlan = planInsightSlots(post);
  const inlineSlot = slotPlan.slots.find((slot) => slot.placement === "inline");
  const asideSlot = slotPlan.slots.find((slot) => slot.placement === "aside");
  const footerSlot = slotPlan.slots.find((slot) => slot.placement === "footer");

  return (
    <div className="ins-page">
      <ReadingProgress target="insight-article" />
      <article id="insight-article" data-publication-sha256={publicationSha256} data-insight-tier={post.tier} data-insight-kind={post.kind} className="ins-article">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
        {faqSchema ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} /> : null}
        <div className="ins-col">
          <Link href={tender ? "/blog?topic=Tenders" : "/blog"} className="ins-back">
            <ArrowLeft className="h-4 w-4" />
            {tender ? "All tenders" : "All articles"}
          </Link>
          {tender ? (
            <p className="ins-kicker ins-tender-kicker" data-tender-status={tender.status}>
              <span className="ins-tender-kicker-type">Tender · {tenderStatusLabel(tender.status)}</span>
              <span aria-hidden="true"> · </span>
              <span>{tender.category}</span>
            </p>
          ) : (
            <p className="ins-kicker">{post.category}</p>
          )}
          <h1>{post.title}</h1>
          <p className="ins-deck">{post.excerpt}</p>
          <div className="ins-byline">
            <span>By <Link href="/about">{post.author}</Link></span>
            <time dateTime={post.date}>Published {longDate(post.date)}</time>
            {post.dateModified && post.dateModified !== post.date ? <time dateTime={post.dateModified}>Updated {longDate(post.dateModified)}</time> : null}
            <span>{post.readTime}</span>
            <ArticleViews slug={post.slug} publishedAt={post.date} />
          </div>
          <ShareBar title={post.title} url={url} />

          {!tender ? (
            <figure className={cover.width >= 800 ? "ins-hero ins-wide" : "ins-hero"}>
              {distinctMobileCover ? (
                <Image src={cover.mobileSrc} alt={cover.alt} width={cover.mobileWidth} height={cover.mobileHeight} sizes="(max-width: 1023px) 100vw, 0px" loading="eager" fetchPriority="high" className="h-auto w-full lg:hidden" />
              ) : null}
              <Image src={cover.src} alt={cover.alt} width={cover.width} height={cover.height} sizes="(max-width: 1028px) 100vw, 980px" priority fetchPriority="high" className={distinctMobileCover ? "hidden h-auto w-full lg:block" : "ins-crop h-auto w-full"} />
              <figcaption>{cover.caption.includes("](") ? <InlineText text={cover.caption} /> : cover.caption}</figcaption>
            </figure>
          ) : (
            <TenderSummaryCard tender={tender} canonicalUrl={url} initialIsoDate={referenceIsoDate} />
          )}

          {post.directAnswer ? (
            <section className="ins-block">
              <p className="ins-kicker">Direct answer</p>
              <p>{post.directAnswer}</p>
            </section>
          ) : null}

          {post.keyTakeaways ? (
            <section className="ins-block ins-wide">
              <h2>{post.keyTakeawaysHeading ?? "What to verify before the deposit"}</h2>
              <ul style={{ listStyle: "none", paddingLeft: 0 }}>
                {post.keyTakeaways.map((item) => (
                  <li key={item} className="flex gap-3">
                    <Check className="mt-1 h-5 w-5 shrink-0 text-[#1d5fd6]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {post.evidenceChain ? (
            <section className="ins-part">
              <p className="ins-kicker">Evidence map</p>
              <h2>{post.evidenceChainHeading ?? "The required evidence chain"}</h2>
              <p>
                Each gate must connect to the records before and after it. A complete-looking document at one stage cannot repair a missing link elsewhere.
              </p>
              <div className="ins-rows ins-evidence">
                {post.evidenceChain.map((row) => (
                  <div key={row.gate}>
                    <h3>{row.gate}</h3>
                    <p>{row.evidence}</p>
                    <p className="ins-meta">{row.requiredMatch}</p>
                  </div>
                ))}
              </div>
              <div className="ins-table ins-wide ins-evidence-table">
                <table>
                  <thead>
                    <tr>
                      <th className="w-[22%]">Gate</th>
                      <th className="w-[39%]">Evidence to collect</th>
                      <th className="w-[39%]">Required match</th>
                    </tr>
                  </thead>
                  <tbody>
                    {post.evidenceChain.map((row) => (
                      <tr key={row.gate}>
                        <th scope="row">{row.gate}</th>
                        <td>{row.evidence}</td>
                        <td>{row.requiredMatch}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ) : null}

          {post.articleBody ? (
            <ArticleBody
              blocks={post.articleBody}
              inlineAfterIndex={slotPlan.inlineAfterBlock}
              inlineSlot={inlineSlot ? <InsightCtaSlot {...inlineSlot} /> : null}
            />
          ) : null}

          {asideSlot ? <InsightCtaSlot {...asideSlot} /> : null}

          {post.checklist ? (
            <section className="ins-part">
              <p className="ins-kicker">Evidence checklist</p>
              <h2>{post.checklistHeading ?? "The minimum deposit-release file"}</h2>
              <div className="ins-cards">
                {post.checklist.map((group) => (
                  <div key={group.category}>
                    <h3>{group.category}</h3>
                    <ul>
                      {group.evidence.map((item) => <li key={item}>{item}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {post.decisionMatrix ? (
            <section className="ins-part">
              <p className="ins-kicker">Decision rule</p>
              <h2>Proceed, hold, or reject</h2>
              {post.decisionMatrix.map((row) => (
                <div key={row.decision} className="ins-decision" data-decision={row.decision}>
                  <div className="flex items-center gap-2"><ShieldAlert className="h-5 w-5" /><strong>{row.decision}</strong></div>
                  <p>{row.signal}</p>
                  <p>{row.response}</p>
                </div>
              ))}
            </section>
          ) : null}

          {post.faqs ? (
            <section className="ins-part">
              <p className="ins-kicker">Buyer questions</p>
              <h2>Frequently asked questions</h2>
              <div className="ins-rows">
                {post.faqs.map((faq) => (
                  <div key={faq.question}>
                    <h3>{faq.question}</h3>
                    <p>{faq.answer}</p>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {post.references ? (
            <section className="ins-part">
              <p className="ins-kicker">Reading notes</p>
              <h2>{post.referencesHeading ?? "Official references for the project audit brief"}</h2>
              <p>
                {post.referencesIntro ?? "These sources help define the audit questions, but the contract, approved drawings, project specification, destination rules, and current standard editions remain controlling."}
              </p>
              <div className="ins-rows">
                {post.references.map((reference) => (
                  <div key={reference.href}>
                    <a href={reference.href} target="_blank" rel="noreferrer" className="font-semibold text-[#1d5fd6]">
                      {reference.title}
                    </a>
                    <p className="ins-meta">{reference.publisher}</p>
                    <p>{reference.note}</p>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {post.relatedLinks ? (
            <section className="ins-part">
              <p className="ins-kicker">Continue the decision</p>
              <h2>Related buyer guides</h2>
              <div className="ins-cards">
                {post.relatedLinks.map((related) => (
                  <Link key={related.href} href={related.href}>
                    <h3>{related.title}</h3>
                    <p>{related.description}</p>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          {footerSlot ? <InsightCtaSlot {...footerSlot} /> : null}

          <nav className="ins-follow" aria-label="Official channels">
            <span className="ins-follow-label">Follow</span>
            <div className="ins-follow-links">
              {siteConfig.social.official.map((item) => {
                const Icon = OFFICIAL_SOCIAL_ICONS[item.id];
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Icon size={15} strokeWidth={1.9} aria-hidden="true" />
                    <span>{item.label}</span>
                  </a>
                );
              })}
            </div>
          </nav>

          <aside className="ins-author">
            <p className="ins-kicker">About the author</p>
            <h2>{post.author}</h2>
            <p>
              James has over a decade of experience in international engineering procurement, global sourcing, and cross-border trade. He has worked with manufacturers, suppliers, and project teams across multiple international markets, gaining practical experience in supplier selection, commercial negotiations, and international supply chains. At SourceRating, he shares buyer-focused insights to help businesses evaluate suppliers, compare offers, manage sourcing risks, and make more informed purchasing decisions.
            </p>
            <div>
              <Link href="/about">About James</Link>
              <a href="mailto:contact@sourcerating.com">contact@sourcerating.com</a>
              <a href="https://www.linkedin.com/in/hcrdi/">LinkedIn</a>
            </div>
          </aside>
        </div>
      </article>
      <div className="ins-col">
        <div id="newsletter" className="ins-newsletter"><NewsletterSignup tenderOptions={tenderOptions} /></div>
      </div>
    </div>
  );
}
