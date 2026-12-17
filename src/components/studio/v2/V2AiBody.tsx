"use client";

import { Check, Play } from "lucide-react";
import type { DemoVideo } from "@/lib/studio/demo-video";
import type { V2Copy } from "./types";

// The AI & Video view. The walkthrough video comes first (a quiet placeholder until
// the file is published), then what AI Smart Support will do for a buyer, with one
// honest line that it is not open yet. Written for the customer: no internal status.
export function V2AiBody({ copy, video, onEnquire }: { copy: V2Copy; video: DemoVideo | null; onEnquire: () => void }) {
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

      <section className="v2-ai-card" aria-labelledby="v2-ai-name">
        <h3 id="v2-ai-name">
          {copy.ai.title}
          <span className="v2-tag">{copy.ai.tag}</span>
        </h3>
        <ul className="v2-checks">
          {copy.ai.points.map((point) => (
            <li key={point}><Check size={17} aria-hidden="true" className="v2-yes" /><span>{point}</span></li>
          ))}
        </ul>
        <p className="v2-fine">{copy.ai.end}</p>
      </section>

      <button type="button" className="v2-btn v2-btn-primary v2-ai-cta" onClick={onEnquire} aria-haspopup="dialog">
        {copy.ai.cta}
      </button>
    </div>
  );
}
