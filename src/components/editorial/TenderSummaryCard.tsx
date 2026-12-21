"use client";

import { useEffect, useState } from "react";
import { effectiveTenderStatus, tenderDeadlineLabel, tenderStatusLabel, type TenderMeta } from "@/lib/tenders";

const longDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });

function sameCanonicalUrl(sourceUrl: string, canonicalUrl: string): boolean {
  try {
    return new URL(sourceUrl).href === new URL(canonicalUrl).href;
  } catch {
    return sourceUrl === canonicalUrl;
  }
}

export function TenderSummaryCard({
  tender,
  canonicalUrl,
  initialIsoDate,
}: {
  tender: TenderMeta;
  canonicalUrl: string;
  initialIsoDate: string;
}) {
  const [todayIso, setTodayIso] = useState(initialIsoDate);
  useEffect(() => {
    const liveIso = new Date().toISOString().slice(0, 10);
    if (liveIso !== initialIsoDate) setTodayIso(liveIso);
  }, [initialIsoDate]);

  const refDate = new Date(`${todayIso}T00:00:00Z`);
  const status = effectiveTenderStatus(tender, refDate);
  const deadlineNote = tenderDeadlineLabel(tender, refDate);
  const externalSource = /^https:\/\//i.test(tender.source_url) && !sameCanonicalUrl(tender.source_url, canonicalUrl);

  return (
    <section
      className="ins-tender-summary"
      aria-label="Tender decision summary"
      data-tender-summary=""
      data-tender-status={status}
    >
      <div className="ins-tender-summary-head">
        <span className="ins-kicker">Tender summary</span>
        <div className="ins-tender-summary-badges">
          <span className="ins-tender-badge" data-tender-status={status}>{tenderStatusLabel(status)}</span>
          <span className="ins-tender-countdown" data-tender-status={status}>{deadlineNote}</span>
        </div>
      </div>

      <dl className="ins-tender-summary-grid">
        <div>
          <dt>Tender ID</dt>
          <dd className="ins-tender-mono">{tender.tender_id}</dd>
        </div>
        <div>
          <dt>Status</dt>
          <dd>{tenderStatusLabel(status)}</dd>
        </div>
        <div>
          <dt>Country</dt>
          <dd>{tender.country}</dd>
        </div>
        <div>
          <dt>Category</dt>
          <dd>{tender.category}</dd>
        </div>
        <div>
          <dt>Published</dt>
          <dd><time dateTime={tender.publish_date}>{longDate(tender.publish_date)}</time></dd>
        </div>
        <div>
          <dt>Deadline</dt>
          <dd>
            <time dateTime={tender.deadline}>{longDate(tender.deadline)}</time>
          </dd>
        </div>
        <div className="ins-tender-summary-wide">
          <dt>Buyer</dt>
          <dd>{tender.buyer}</dd>
        </div>
        <div className="ins-tender-summary-wide">
          <dt>Source</dt>
          <dd>
            {externalSource ? (
              <a href={tender.source_url} target="_blank" rel="noreferrer">{tender.source}</a>
            ) : (
              tender.source
            )}
          </dd>
        </div>
      </dl>
    </section>
  );
}
