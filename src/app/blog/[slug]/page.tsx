import { createHash } from "node:crypto";
import { NewsletterSignup } from "@/components/editorial/NewsletterSignup";
import { ArticleViews } from "@/components/editorial/ArticleViews";
import { ReadingProgress, ShareBar } from "@/components/insight/ArticleTools";
import { StudioBanner } from "@/components/insight/StudioBanner";
import { ArticleBody, InlineText } from "@/components/shared/ArticleBody";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Check, ShieldAlert } from "lucide-react";
import { notFound } from "next/navigation";
import { blogPosts, getBlogPost } from "@/data/blog";
import { siteConfig } from "@/data/site-config";
import { generatePageMetadata } from "@/lib/metadata";

interface PageProps { params: Promise<{ slug: string }>; }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) return { title: "Guide not found" };
  return generatePageMetadata({
    title: post.seoTitle ?? post.title,
    description: post.excerpt,
    path: `/blog/${post.slug}`,
    // Editorial SVG diagrams are for the article body; social previews need a raster fallback.
    ogImage: post.coverImage && /\.(?:svg|avif)$/i.test(post.coverImage.src) ? undefined : post.coverImage,
  });
}

export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

const longDate = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) notFound();
  // Exact content revision evidence for publishing readback. The digest covers
  // URLs, table headers/cells, captions and every other serialized post field.
  const publicationSha256 = createHash("sha256").update(JSON.stringify(post)).digest("hex");

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    dateModified: post.dateModified ?? post.date,
    mainEntityOfPage: `${siteConfig.url}/blog/${post.slug}`,
    author: {
      "@type": "Person",
      name: "James Cheng",
      url: `${siteConfig.url}/about`,
      sameAs: [siteConfig.social.linkedin],
    },
    publisher: { "@type": "Organization", name: siteConfig.name, url: siteConfig.url },
    image: post.coverImage ? {
      "@type": "ImageObject",
      url: new URL(post.coverImage.src, siteConfig.url).href,
      width: post.coverImage.width,
      height: post.coverImage.height,
      caption: post.coverImage.caption,
    } : `${siteConfig.url}/brand/og-default.png`,
    ...(post.references ? { citation: post.references.map((reference) => reference.href) } : {}),
  };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
      { "@type": "ListItem", position: 2, name: "Buyer guides", item: `${siteConfig.url}/blog` },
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

  return (
    <div className="ins-page">
      <ReadingProgress target="insight-article" />
      <article id="insight-article" data-publication-sha256={publicationSha256} className="ins-article">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
        {faqSchema ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} /> : null}
        <div className="ins-col">
          <Link href="/blog" className="ins-back">
            <ArrowLeft className="h-4 w-4" />
            All articles
          </Link>
          <p className="ins-kicker">{post.category}</p>
          <h1>{post.title}</h1>
          <p className="ins-deck">{post.excerpt}</p>
          <div className="ins-byline">
            <span>By <Link href="/about">James Cheng</Link></span>
            <time dateTime={post.date}>Published {longDate(post.date)}</time>
            {post.dateModified && post.dateModified !== post.date ? <time dateTime={post.dateModified}>Updated {longDate(post.dateModified)}</time> : null}
            <span>{post.readTime}</span>
            <ArticleViews slug={post.slug} publishedAt={post.date} />
          </div>
          <ShareBar title={post.title} url={url} />

          {cover ? (
            <figure className={cover.width >= 800 ? "ins-hero ins-wide" : "ins-hero"}>
              {cover.mobileSrc ? (
                <Image src={cover.mobileSrc} alt={cover.alt} width={cover.mobileWidth ?? 720} height={cover.mobileHeight ?? 1180} sizes="(max-width: 1023px) 100vw, 0px" className="h-auto w-full lg:hidden" />
              ) : null}
              <Image src={cover.src} alt={cover.alt} width={cover.width} height={cover.height} sizes="(max-width: 1028px) 100vw, 980px" priority className={cover.mobileSrc ? "hidden h-auto w-full lg:block" : "ins-crop h-auto w-full"} />
              <figcaption>{cover.caption.includes("](") ? <InlineText text={cover.caption} /> : cover.caption}</figcaption>
            </figure>
          ) : null}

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

          {post.articleBody ? <ArticleBody blocks={post.articleBody} /> : null}

          {post.sections.length > 0 ? <div className={post.articleBody?.length ? "ins-part" : undefined}>
            {post.sections.map((section, sectionIndex) => (
              <section key={section.heading}>
                <h2>{section.heading}</h2>
                <p>{section.body}</p>
                {section.bullets ? (
                  <ul>
                    {section.bullets.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                ) : null}
                {section.callout ? (
                  <div className="ins-decision" data-decision={section.callout.tone === "warning" ? "HOLD" : section.callout.tone === "positive" ? "PROCEED" : undefined} style={section.callout.tone === "warning" || section.callout.tone === "positive" ? undefined : { background: "#f6f4ef" }}>
                    <p><strong>{section.callout.label}</strong></p>
                    <p>{section.callout.text}</p>
                  </div>
                ) : null}
                {post.photoSections?.filter(photo=>photo.after===sectionIndex).map(photo=><figure key={photo.src} className={photo.width > photo.height && photo.width >= 800 ? "ins-wide" : undefined}><Image src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} sizes="(max-width:1028px) 100vw, 980px" className="h-auto w-full"/><figcaption><InlineText text={photo.caption}/></figcaption></figure>)}
              </section>
            ))}
          </div> : null}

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

          <aside className="ins-author">
            <p className="ins-kicker">About the author</p>
            <h2>James Cheng</h2>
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
        <NewsletterSignup />
      </div>
      <StudioBanner />
    </div>
  );
}
