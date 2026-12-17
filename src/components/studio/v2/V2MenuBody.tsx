"use client";

import { Check, ChevronDown, ChevronRight, FileText, MessageSquareText, Minus, Play } from "lucide-react";
import type { DemoVideo } from "@/lib/studio/demo-video";
import type { V2Section, V2Target } from "@/lib/studio/v2";
import type { V2Copy, V2Link } from "./types";

// Everything that is not a first-screen decision, in three groups by how often it
// is needed: the two actions (pricing, enquiry) first; then the explanations as
// native disclosures, one open at a time (scope / SOW and payment, the status of
// AI Smart Support, the demo video slot); then the small print (privacy, photo
// credits). The views open in place: nothing here leaves the v2 experience.
export function V2MenuBody({
  copy,
  video,
  section,
  onSection,
  onOpen,
}: {
  copy: V2Copy;
  video: DemoVideo | null;
  section: V2Section | null;
  onSection: (next: V2Section | null) => void;
  onOpen: (target: V2Target) => void;
}) {
  function bind(id: V2Section) {
    return {
      id: `v2-sec-${id}`,
      open: section === id,
      onToggle: (e: React.SyntheticEvent<HTMLDetailsElement>) => {
        const isOpen = e.currentTarget.open;
        if (isOpen && section !== id) onSection(id);
        else if (!isOpen && section === id) onSection(null);
      },
    };
  }

  const actions = copy.links.filter((link) => link.target.kind === "pricing" || link.target.kind === "enquiry");
  const smallPrint = copy.links.filter((link) => link.target.kind !== "pricing" && link.target.kind !== "enquiry");
  const renderLinks = (links: V2Link[], label: string) => (
    <nav className="v2-links" aria-label={label}>
      {links.map((link) => (
        <button key={link.label} type="button" onClick={() => onOpen(link.target)} aria-haspopup="dialog">
          <span>{link.label}</span>
          <ChevronRight size={18} aria-hidden="true" className="v2-flip" />
        </button>
      ))}
    </nav>
  );

  return (
    <div className="v2-menu-body">
      {renderLinks(actions, copy.menu)}

      <div className="v2-group">
      <details className="v2-acc" {...bind("scope")}>
        <summary>
          <FileText size={20} aria-hidden="true" />
          <span className="v2-acc-t">{copy.scope.title}</span>
          <ChevronDown size={18} aria-hidden="true" className="v2-acc-chev" />
        </summary>
        <div className="v2-acc-body">
          <h3>{copy.scope.includedT}</h3>
          <ul className="v2-checks">
            {copy.scope.included.map((item) => (
              <li key={item}><Check size={17} aria-hidden="true" className="v2-yes" /><span>{item}</span></li>
            ))}
          </ul>
          <h3>{copy.scope.requestT}</h3>
          <ul className="v2-checks">
            {copy.scope.request.map((item) => (
              <li key={item}><Minus size={17} aria-hidden="true" className="v2-no" /><span>{item}</span></li>
            ))}
          </ul>
          <p className="v2-fine">{copy.scope.note}</p>
          <h3>{copy.scope.payT}</h3>
          <ul className="v2-plain">
            {copy.scope.pay.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </details>

      <details className="v2-acc" {...bind("ai-support")}>
        <summary>
          <MessageSquareText size={20} aria-hidden="true" />
          <span className="v2-acc-t">
            {copy.ai.title}
            <span className="v2-tag">{copy.ai.tag}</span>
          </span>
          <ChevronDown size={18} aria-hidden="true" className="v2-acc-chev" />
        </summary>
        <div className="v2-acc-body">
          <p>{copy.ai.body}</p>
        </div>
      </details>

      <details className="v2-acc" {...bind("video")}>
        <summary>
          <Play size={20} aria-hidden="true" />
          <span className="v2-acc-t">{copy.video.title}</span>
          <ChevronDown size={18} aria-hidden="true" className="v2-acc-chev" />
        </summary>
        <div className="v2-acc-body">
          {video ? (
            <video className="v2-video" controls preload="none" playsInline poster={video.poster} aria-label={copy.video.title}>
              <source src={video.src} type={video.type} />
            </video>
          ) : (
            <div className="v2-video-slot" role="img" aria-label={`${copy.video.title}: ${copy.video.soon}`}>
              <span className="v2-play"><Play size={24} aria-hidden="true" /></span>
              <span>{copy.video.soon}</span>
            </div>
          )}
          <p>{copy.video.body}</p>
        </div>
      </details>
      </div>

      {renderLinks(smallPrint, copy.info.privacy)}
    </div>
  );
}
