import views from "@/data/article-views.json";
/** The recorded count when there is one; nothing at all otherwise (never "0 views"). */
export function ArticleViews({ slug, publishedAt }: { slug: string; publishedAt: string }) {
  const count = (views.counts as Record<string, number>)[slug];
  if (!(publishedAt <= views.periodEnd && Number.isFinite(count) && count >= 0)) return null;
  return <span>
    {`${count.toLocaleString("en-US")} views`}
    <span className="sr-only">. Recorded page views for {views.periodStart} to {views.periodEnd}; not realtime. Repeated visits count, not unique readers or completed reads. Visits without analytics consent may be absent.</span>
  </span>;
}
