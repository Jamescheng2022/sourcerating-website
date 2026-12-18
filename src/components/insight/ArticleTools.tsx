"use client";
import { useEffect, useRef, useState } from "react";
import { Link2, MessageCircle } from "lucide-react";
import { STUDIO_WHATSAPP, WHATSAPP_LABEL, whatsappHref } from "@/lib/studio/contact-channels";

/** How far through the article the reader is, as a 2px line at the top of the window. */
export function ReadingProgress({ target }: { target: string }) {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const paint = () => {
      frame = 0;
      const article = document.getElementById(target);
      if (!article || !bar.current) return;
      const { top, height } = article.getBoundingClientRect();
      const travel = height - window.innerHeight;
      const done = travel > 0 ? Math.min(1, Math.max(0, -top / travel)) : 1;
      bar.current.style.transform = `scaleX(${done})`;
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(paint); };
    paint();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      cancelAnimationFrame(frame);
    };
  }, [target]);
  return <div ref={bar} className="ins-progress" aria-hidden="true" />;
}

export function ShareBar({ title, url }: { title: string; url: string }) {
  const [copied, setCopied] = useState<"" | "Link copied" | "Copy failed">("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied("Link copied");
    } catch {
      setCopied("Copy failed");
    }
  }
  return (
    <div className="ins-share">
      <button type="button" onClick={copy}><Link2 size={17} aria-hidden="true" />Copy link</button>
      {STUDIO_WHATSAPP && (
        <a href={`${whatsappHref(STUDIO_WHATSAPP)}?text=${encodeURIComponent(`${title}\n${url}`)}`} target="_blank" rel="noreferrer">
          <MessageCircle size={17} aria-hidden="true" />{WHATSAPP_LABEL}
        </a>
      )}
      <span role="status">{copied}</span>
    </div>
  );
}
