import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { InsightCta, InsightKind, InsightTopic } from "@/lib/insights-schema";
import { insightStudioHref, type InsightSlotPlacement } from "@/lib/insight-slots";

// Studio links are full page loads so Studio's document styles stay isolated
// from SR Insight; the query parameters preserve the editorial source.

interface InsightCtaSlotProps {
  placement: InsightSlotPlacement;
  kind?: InsightKind;
  topic?: InsightTopic | string;
  cta?: InsightCta;
  archived?: boolean;
}

const INLINE_COPY: Record<Exclude<InsightKind, "tender">, { prompt: string; label: string }> = {
  guide: {
    prompt: "Need a buyer-facing page?",
    label: "See an SR Studio sample",
  },
  news: {
    prompt: "Explaining an update?",
    label: "See an SR Studio sample",
  },
};

const FOOTER_COPY: Record<InsightKind, { heading: string; body: string; label: string }> = {
  guide: {
    heading: "Need a buyer-facing site built around this guide?",
    body: "SR Studio turns a clear sourcing process into a focused industrial website, with multilingual pages and a direct enquiry path.",
    label: "Explore an SR Studio sample",
  },
  news: {
    heading: "Need to turn this update into a clear page for your buyers?",
    body: "SR Studio helps present a regulatory, logistics or market change in a structured website your team can share.",
    label: "See how SR Studio works",
  },
  tender: {
    heading: "Need a clear project or tender microsite?",
    body: "Present scope, documents and supplier requirements in a structured site built with SR Studio.",
    label: "Explore an SR Studio sample",
  },
};

type AsideActionType = "risk-screen" | "inquiry" | "subscribe";

interface AsideAction {
  type: AsideActionType;
  kicker: string;
  heading: string;
  body: string;
  label: string;
  href: string;
}

function asideAction(kind: InsightKind, cta?: InsightCta): AsideAction {
  if (cta) {
    return {
      type: cta.type === "risk-screen" ? "risk-screen" : "inquiry",
      kicker: "Supplemental check",
      heading: cta.heading,
      body: cta.body,
      label: cta.label,
      href: cta.href,
    };
  }
  if (kind === "news") {
    return {
      type: "risk-screen",
      kicker: "Risk screen",
      heading: "Check the supplier or trade exposure before acting",
      body: "Start with one supplier and one concrete concern. The free first-pass screen shows what evidence to request next.",
      label: "Run a free risk screen",
      href: "/risk-screen",
    };
  }
  if (kind === "tender") {
    return {
      type: "inquiry",
      kicker: "Project enquiry",
      heading: "Discuss the scope before you issue or respond",
      body: "Share the category, destination and stage. We will help frame the supplier or inspection questions that matter.",
      label: "Ask about a supplier or project",
      href: "/contact",
    };
  }
  return {
    type: "subscribe",
    kicker: "Stay updated",
    heading: "Get the next buyer guide by email",
    body: "Practical sourcing and inspection notes, with no daily inbox noise.",
    label: "Subscribe to SR Insight",
    href: "#newsletter",
  };
}

export function InsightCtaSlot({ placement, kind = "guide", topic, cta, archived = false }: InsightCtaSlotProps) {
  if (archived) return null;

  if (placement === "inline") {
    if (kind === "tender") return null;
    const copy = INLINE_COPY[kind];
    return (
      <p className="ins-slot-inline" data-insight-slot="inline" data-slot-kind={kind}>
        <span>{copy.prompt}</span>
        <a href={insightStudioHref(kind, "inline", topic)} data-studio-soft-route="">
          {copy.label}
          <ArrowRight size={14} aria-hidden="true" />
        </a>
      </p>
    );
  }

  if (placement === "aside") {
    const action = asideAction(kind, cta);
    const actionClass = "ins-slot-action";
    return (
      <aside
        className="ins-slot-aside"
        data-insight-slot="aside"
        data-slot-kind={kind}
        data-slot-action={action.type}
        {...(cta ? { "data-insight-cta": cta.type } : {})}
        aria-labelledby="insight-aside-title"
      >
        <p className="ins-kicker">{action.kicker}</p>
        <h2 id="insight-aside-title">{action.heading}</h2>
        <p>{action.body}</p>
        <div className="ins-slot-actions">
          {action.href.startsWith("#") ? (
            <a href={action.href} className={actionClass}>
              {action.label}
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          ) : (
            <Link href={action.href} className={actionClass}>
              {action.label}
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          )}
        </div>
      </aside>
    );
  }

  const copy = FOOTER_COPY[kind];
  const secondary = cta?.secondaryHref && cta.secondaryLabel
    ? { href: cta.secondaryHref, label: cta.secondaryLabel }
    : { href: "#newsletter", label: "Get new guides by email" };

  return (
    <aside className="ins-cta ins-slot-footer" data-insight-slot="footer" data-slot-kind={kind} aria-labelledby="insight-cta-title">
      <p className="ins-kicker">SR Studio</p>
      <h2 id="insight-cta-title">{copy.heading}</h2>
      <p>{copy.body}</p>
      <div className="ins-cta-actions">
        <a href={insightStudioHref(kind, "footer", topic)} data-studio-soft-route="" className="ins-cta-primary">
          {copy.label}
          <ArrowUpRight size={17} aria-hidden="true" />
        </a>
        {secondary.href.startsWith("#") ? (
          <a href={secondary.href} className="ins-cta-secondary">{secondary.label}</a>
        ) : (
          <Link href={secondary.href} className="ins-cta-secondary">{secondary.label}</Link>
        )}
      </div>
    </aside>
  );
}
