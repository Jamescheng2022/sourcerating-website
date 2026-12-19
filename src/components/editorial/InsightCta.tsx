import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { InsightCta as InsightCtaData } from "@/lib/insights-schema";

export function InsightCta({ cta }: { cta?: InsightCtaData }) {
  if (!cta) return null;
  return (
    <aside className="ins-cta" data-insight-cta={cta.type} aria-labelledby="insight-cta-title">
      <p className="ins-kicker">Next step</p>
      <h2 id="insight-cta-title">{cta.heading}</h2>
      <p>{cta.body}</p>
      <div className="ins-cta-actions">
        <Link href={cta.href} className="ins-cta-primary">
          {cta.label}
          <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
        {cta.secondaryHref && cta.secondaryLabel ? (
          <Link href={cta.secondaryHref} className="ins-cta-secondary">
            {cta.secondaryLabel}
          </Link>
        ) : null}
      </div>
    </aside>
  );
}
