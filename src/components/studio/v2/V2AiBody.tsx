"use client";

import { MessageCircle, Newspaper, Play } from "lucide-react";
import type { DemoVideo } from "@/lib/studio/demo-video";
import type { V2Copy } from "./types";

// The Smart site view. The walkthrough video comes first (a quiet placeholder until the file is
// published), then the two things a living website does for the owner, in plain words: posts from a phone
// land in the site's Updates section, and AI Smart Support answers buyers and hands over to the team.
// One honest line says it is not open yet. Written for the customer: no internal status, no technical terms.
export function V2AiBody({ copy, video, onEnquire }: { copy: V2Copy; video: DemoVideo | null; onEnquire: () => void }) {
  const items = [
    { key: "updates", icon: <Newspaper size={20} aria-hidden="true" />, ...copy.ai.updates },
    { key: "assistant", icon: <MessageCircle size={20} aria-hidden="true" />, ...copy.ai.assistant },
  ];
  return (
    <div className="v2-ai">
      {video ? (
        <figure className="v2-ai-video">
          <video className="v2-video" controls preload="none" playsInline poster={video.poster} aria-label={copy.video.title}>
            <source src={video.src} type={video.type} />
          </video>
          <figcaption>{copy.video.body}</figcaption>
        </figure>
      ) : (
        <div className="v2-video-slot" role="img" aria-label={copy.video.soon}>
          <span className="v2-play"><Play size={24} aria-hidden="true" /></span>
          <span>{copy.video.soon}</span>
        </div>
      )}

      {items.map((item) => (
        <section key={item.key} className="v2-ai-card v2-smart" data-smart={item.key} aria-labelledby={`v2-smart-${item.key}`}>
          <div className="v2-smart-head">
            <span className="v2-smart-ic">{item.icon}</span>
            <h3 id={`v2-smart-${item.key}`}>{item.title}</h3>
          </div>
          <p className="v2-smart-body">{item.body}</p>
          <span className="v2-tag">{copy.ai.tag}</span>
        </section>
      ))}

      <p className="v2-fine v2-ai-end">{copy.ai.end}</p>

      <button type="button" className="v2-btn v2-btn-primary v2-ai-cta" onClick={onEnquire} aria-haspopup="dialog">
        {copy.ai.cta}
      </button>
    </div>
  );
}
