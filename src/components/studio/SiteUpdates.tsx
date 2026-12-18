import Image from "next/image";
import { getSiteChrome } from "@/lib/studio/site-integrations-i18n";
import type { SiteUpdatesSection } from "@/lib/studio/site-integrations";
import type { LocaleCode } from "@/lib/studio/i18n";

// The standard Updates section of a sample page (News when the company prefers that word).
// Plain server markup: the cards are part of the exported HTML, so they are indexable on a real
// site and need no script. In static mode (all samples) nothing is requested from anywhere.
export function SiteUpdates({ section, locale, accent }: { section: SiteUpdatesSection; locale: LocaleCode; accent: string }) {
  const chrome = getSiteChrome(locale);
  const id = `upd-${section.config.companySlug}`;
  return (
    <section
      className="mx-wrap mx-upd"
      aria-labelledby={id}
      style={{ "--upd-accent": accent } as React.CSSProperties}
      data-site-updates=""
      data-updates-mode={section.config.mode}
      data-updates-variant={section.config.headingVariant}
    >
      <h2 id={id} className="mx-upd-h">{section.heading}</h2>
      <ul className="mx-upd-list">
        {section.items.map((item) => (
          <li key={item.id} className="mx-upd-card" data-update-kind={item.kind}>
            {item.image && <Image src={item.image} alt="" width={640} height={264} loading="lazy" />}
            <div className="mx-upd-body">
              <p className="mx-upd-meta">
                <span className="mx-upd-kind">{chrome.kinds[item.kind].label}</span>
                {/* The samples carry no dates: a written-in date goes stale and reads as real news. */}
                {section.config.mode === "remote" && <time dateTime={item.date}>{item.date}</time>}
              </p>
              <h3>{item.title}</h3>
              <p className="mx-upd-line">{item.summary}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
