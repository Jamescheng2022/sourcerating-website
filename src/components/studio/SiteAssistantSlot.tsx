"use client";

import { useEffect, useRef, useState } from "react";
import { MessageCircle, X } from "lucide-react";
import { assistantScriptUrl, resolveAssistantConfig, type SiteAssistantConfig } from "@/lib/studio/site-integrations";

export interface AssistantQuestion {
  id: string;
  label: string;
  answer: string;
}

interface Message {
  id: string;
  from: "me" | "bot";
  text: string;
}

/**
 * The AI assistant slot in the bottom-end corner of a sample page (bottom-left in right-to-left languages).
 *
 * Preview mode (the default, and every sample page): a round button that opens a small bubble with a few
 * quick questions. The replies are written in the page and appear instantly; nothing is loaded from, or
 * sent to, anywhere else. Live mode (a real site that fills in `siteKey` and `widgetUrl`): the slot adds
 * the company's own assistant script and shows nothing of its own. Escape or a tap outside closes the bubble.
 */
export function SiteAssistantSlot({
  config,
  title,
  open: openLabel,
  close,
  hello,
  preview,
  note,
  questions,
  tone,
}: {
  config: SiteAssistantConfig;
  title: string;
  open: string;
  close: string;
  hello: string;
  preview: string;
  note: string;
  questions: AssistantQuestion[];
  tone: "light" | "dark";
}) {
  const safe = resolveAssistantConfig(config);
  const scriptUrl = assistantScriptUrl(safe);
  const [isOpen, setIsOpen] = useState(false);
  const [thread, setThread] = useState<Message[]>([]);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  // Live mode: the company's own assistant brings its own button, so this slot only adds the script.
  useEffect(() => {
    if (!scriptUrl) return;
    const el = document.createElement("script");
    el.src = scriptUrl;
    el.async = true;
    el.dataset.siteKey = safe.siteKey;
    if (safe.handoffUrl) el.dataset.handoffUrl = safe.handoffUrl;
    document.body.appendChild(el);
    return () => el.remove();
  }, [scriptUrl, safe.siteKey, safe.handoffUrl]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onPointer = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setIsOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [isOpen]);

  useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: "nearest" });
  }, [thread]);

  if (!safe.enabled || scriptUrl) return null;

  const ask = (q: AssistantQuestion) => {
    setThread((t) => [...t, { id: `${q.id}-me-${t.length}`, from: "me", text: q.label }, { id: `${q.id}-bot-${t.length}`, from: "bot", text: q.answer }]);
  };

  return (
    <div ref={rootRef} className="sa-slot" data-tone={tone} data-position={safe.position} data-assistant-mode={safe.mode} data-site-assistant="">
      {isOpen && (
        <div className="sa-panel" role="dialog" aria-label={title} data-assistant-panel="">
          <div className="sa-head">
            <span className="sa-title">{title}</span>
            <span className="sa-tag">{preview}</span>
            <button ref={closeRef} type="button" className="sa-x" onClick={() => { setIsOpen(false); buttonRef.current?.focus(); }} aria-label={close}>
              <X size={16} aria-hidden="true" />
            </button>
          </div>
          <div className="sa-thread" aria-live="polite">
            <p className="sa-msg" data-from="bot">{hello}</p>
            {thread.map((m) => (
              <p key={m.id} className="sa-msg" data-from={m.from}>{m.text}</p>
            ))}
            <div ref={endRef} />
          </div>
          <div className="sa-chips">
            {questions.map((q) => (
              <button key={q.id} type="button" className="sa-chip" onClick={() => ask(q)} data-assistant-q={q.id}>{q.label}</button>
            ))}
          </div>
          <p className="sa-note">{note}</p>
        </div>
      )}
      <button ref={buttonRef} type="button" className="sa-fab" onClick={() => setIsOpen((v) => !v)} aria-label={openLabel} aria-expanded={isOpen} aria-haspopup="dialog" data-assistant-button="">
        <MessageCircle size={24} aria-hidden="true" />
        <span className="sa-badge" aria-hidden="true">AI</span>
      </button>
    </div>
  );
}
