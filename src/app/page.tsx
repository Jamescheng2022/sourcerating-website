import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EarlyAccess } from "@/components/home/EarlyAccess";
import { WorkflowPreview } from "@/components/home/WorkflowPreview";
import { blogPosts } from "@/data/blog";
import { siteConfig } from "@/data/site-config";
import { generatePageMetadata } from "@/lib/metadata";

// Old search and topic links on "/" are redirected to /blog in next.config.ts.
export const metadata = generatePageMetadata({ title: siteConfig.tagline, description: siteConfig.description, path: "/" });

const FEATURED = [
  "aql-pre-shipment-inspection-sampling-guide",
  "third-country-assembly-certificate-of-origin-eapa-substantial-transformation-guide",
  "supplier-quotation-drawing-revision-control",
];

const STEPS = [
  ["Website enquiry", "An enquiry from your company website starts a project."],
  ["One conversation", "Invite the buyer or supplier into it."],
  ["Confirmed version", "Both sides confirm which file version applies."],
  ["Record to check", "Authorised participants can find the original message and the confirmation time."],
];

const ENTRIES = [
  { name: "SR Studio", text: "Company website design and ongoing operation.", action: "View demos", href: "/studio/en/v2" },
  { name: "SR Insight", text: "Procurement reporting and field notes.", action: "Read articles", href: "/blog" },
];

const focusRing = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#23684f]";

export default function HomePage() {
  const featured = FEATURED.flatMap((slug) => blogPosts.filter((post) => post.slug === slug));
  return (
    <div className="text-[#16241f]">
      <section className="bg-white px-4 py-12 sm:px-6 lg:py-20">
        <div className="mx-auto grid max-w-[1192px] items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div className="min-w-0">
            <h1 className="text-[34px] font-bold leading-[1.08] tracking-[-0.03em] sm:text-[52px]">Business conversations you can follow through.</h1>
            <p className="mt-5 max-w-xl text-[17px] leading-7 text-[#4b5c53] sm:text-lg sm:leading-8">
              Work with customers, suppliers and partners in one place. Keep decisions, documents and confirmations tied to the conversation.
            </p>
            <a href="#early-access" className={`mt-8 inline-flex min-h-[48px] items-center rounded-lg bg-[#23684f] px-6 font-semibold text-white hover:bg-[#1c5440] ${focusRing}`}>
              Request early access
            </a>
          </div>
          <WorkflowPreview />
        </div>
      </section>

      <section aria-labelledby="path-title" className="border-y border-[#e1e8e3] px-4 py-14 sm:px-6">
        <div className="mx-auto max-w-[1192px]">
          <h2 id="path-title" className="text-2xl font-bold tracking-tight sm:text-3xl">From enquiry to record</h2>
          <ol className="mt-8 grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(([title, text], index) => (
              <li key={title} className="border-t-2 border-[#23684f] pt-4">
                <span aria-hidden="true" className="text-sm font-bold text-[#23684f]">{index + 1}</span>
                <h3 className="mt-1 font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#4b5c53]">{text}</p>
              </li>
            ))}
          </ol>
          <p className="mt-8 text-sm font-medium text-[#3f584c]">AI can help organise. It never signs or confirms for anyone.</p>
        </div>
      </section>

      <div className="bg-white px-4 py-14 sm:px-6">
        <div className="mx-auto max-w-[1192px]">
          <div className="grid gap-5 sm:grid-cols-2">
            {ENTRIES.map((entry) => (
              <a key={entry.name} href={entry.href} className={`group rounded-xl border border-[#d9e2dc] p-6 hover:border-[#23684f] ${focusRing}`}>
                <h2 className="text-xl font-bold">{entry.name}</h2>
                <p className="mt-2 text-sm leading-6 text-[#4b5c53]">{entry.text}</p>
                <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#23684f]">
                  {entry.action}
                  <ArrowRight size={16} aria-hidden="true" />
                </span>
              </a>
            ))}
          </div>

          <section aria-labelledby="featured-title" className="mt-14">
            <h2 id="featured-title" className="text-2xl font-bold tracking-tight">Featured articles</h2>
            <ul className="mt-6 grid gap-8 md:grid-cols-3">
              {featured.map((post) => (
                <li key={post.slug} className="min-w-0">
                  <Link href={`/blog/${post.slug}`} className={`group block ${focusRing}`}>
                    {post.coverImage && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={post.coverImage.src} alt="" loading="lazy" width={post.coverImage.width} height={post.coverImage.height} className="aspect-[3/2] w-full rounded-lg object-cover" />
                    )}
                    <h3 className="mt-4 font-serif text-lg font-bold leading-snug group-hover:underline">{post.title}</h3>
                  </Link>
                  <p className="mt-2 text-xs text-[#56675e]"><time dateTime={post.date}>{post.date}</time> · {post.readTime}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <EarlyAccess email={siteConfig.contact.email} />
    </div>
  );
}
