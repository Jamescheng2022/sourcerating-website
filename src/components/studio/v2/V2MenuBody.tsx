"use client";

import { ChevronDown, ChevronRight, MessageSquareText, Play } from "lucide-react";
import type { DemoVideo } from "@/lib/studio/demo-video";
import type { V2Section, V2Target } from "@/lib/studio/v2";
import type { V2Copy, V2Link } from "./types";

// Everything that is not a first-screen decision, in two groups: the explanations
// as native disclosures, one open at a time (the status of AI Smart Support, the
// demo video slot), then the small print (privacy, photo credits). Pricing and the
// enquiry are in the top bar and the phone bar, and scope, extras and payment live
// in the pricing view, so none of them is repeated here. The views open in place:
// nothing here leaves the v2 experience.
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
      <div className="v2-group">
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

      {renderLinks(copy.links, copy.info.privacy)}
    </div>
  );
}
