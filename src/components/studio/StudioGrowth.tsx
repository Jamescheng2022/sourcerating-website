import { BookOpen, Check, Factory, MessageSquareText, Minus, Play, SquarePen, type LucideIcon } from "lucide-react";
import type { GrowthDict } from "@/lib/studio/growth-i18n";
import { DEMO_VIDEO } from "@/lib/studio/demo-video";
import { InfoDrawer } from "./InfoDrawer";

// The page shows the four capabilities as a single row of titles. The long
// explanation, the demo video slot, the subscription scope, the on-request list
// and the payment rules sit in one drawer, opened from the button below or from
// the menu (#platform-more).
export function StudioGrowth({ g }: { g: GrowthDict }) {
  const cards: { Icon: LucideIcon; title: string; body: string; tag?: string }[] = [
    { Icon: SquarePen, title: g.tConsole, body: g.gC1b },
    { Icon: MessageSquareText, title: g.tSupport, body: g.gC2b, tag: g.gAiTag },
    { Icon: Factory, title: g.gC3t, body: g.gC3b },
    { Icon: BookOpen, title: g.gC4t, body: g.gC4b },
  ];
  const included = [g.gS1, g.gS2, g.gS3, g.gS4];
  const onRequest = [g.gR1, g.gR2, g.gR3, g.gR4];
  const payment = [g.bP1, g.bP2, g.bP3, g.bP4];

  return (
    <div className="sg">
      <h2 className="st-h2">{g.gTitle}</h2>

      <ul className="sg-brief">
        {cards.map(({ Icon, title, tag }) => (
          <li key={title}>
            <Icon size={22} aria-hidden="true" />
            <span className="sg-brief-t">
              <span>{title}</span>
              {tag && <span className="sg-tag">{tag}</span>}
            </span>
          </li>
        ))}
      </ul>

      <InfoDrawer id="platform-more" title={g.gTitle} trigger={g.termsT} closeLabel={g.swClose}>
        <p className="sg-lead">{g.gLead}</p>

        <ul className="sg-grid">
          {cards.map(({ Icon, title, body, tag }) => (
            <li key={title} className="sg-card">
              <Icon size={22} aria-hidden="true" />
              <h3>{title}</h3>
              {tag && <span className="sg-tag">{tag}</span>}
              <p>{body}</p>
            </li>
          ))}
        </ul>

        <figure className="sg-video" aria-label={g.vTitle}>
          {DEMO_VIDEO ? (
            <video controls preload="none" playsInline poster={DEMO_VIDEO.poster} aria-label={g.vTitle}>
              <source src={DEMO_VIDEO.src} type={DEMO_VIDEO.type} />
            </video>
          ) : (
            <div className="sg-video-slot" role="img" aria-label={`${g.vTitle}: ${g.vSoon}`}>
              <span className="sg-play"><Play size={26} aria-hidden="true" /></span>
              <span className="sg-soon">{g.vSoon}</span>
            </div>
          )}
          <figcaption>
            <strong>{g.vTitle}</strong>
            <span>{g.vBody}</span>
          </figcaption>
        </figure>

        <div className="sp-sow sg-sow">
          <div>
            <h3>{g.gSubT}</h3>
            <ul>
              {included.map((item) => (
                <li key={item}><Check size={17} aria-hidden="true" className="sp-yes" />{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3>{g.gReqT}</h3>
            <ul>
              {onRequest.map((item) => (
                <li key={item}><Minus size={17} aria-hidden="true" className="sp-no" />{item}</li>
              ))}
            </ul>
          </div>
        </div>
        <p className="sp-note">{g.gNote}</p>

        <div className="sg-pay">
          <h3>{g.bT}</h3>
          <ul>
            {payment.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </InfoDrawer>
    </div>
  );
}
