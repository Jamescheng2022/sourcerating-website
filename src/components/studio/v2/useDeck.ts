"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { stepIndex } from "@/lib/studio/v2";

// Swipe deck bookkeeping. The active slide is the one whose centre is closest
// to the deck's centre, measured from bounding boxes so it is identical in LTR
// and RTL (where scrollLeft is negative).
export function useDeck(count: number) {
  const deckRef = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const deck = deckRef.current;
    if (!deck) return;
    let frame = 0;
    const sync = () => {
      frame = 0;
      const box = deck.getBoundingClientRect();
      const mid = box.left + box.width / 2;
      let best = 0;
      let bestGap = Infinity;
      Array.from(deck.children).forEach((slide, i) => {
        const r = slide.getBoundingClientRect();
        const gap = Math.abs(r.left + r.width / 2 - mid);
        if (gap < bestGap) {
          bestGap = gap;
          best = i;
        }
      });
      setActive(best);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(sync);
    };
    deck.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      deck.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const goTo = useCallback((index: number, smooth = true) => {
    const deck = deckRef.current;
    const slide = deck?.children[index] as HTMLElement | undefined;
    if (!deck || !slide) return;
    const box = deck.getBoundingClientRect();
    const r = slide.getBoundingClientRect();
    // Positive delta moves content left in both writing directions.
    const delta = r.left + r.width / 2 - (box.left + box.width / 2);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    deck.scrollTo({ left: deck.scrollLeft + delta, behavior: smooth && !reduce ? "smooth" : "auto" });
    setActive(index);
  }, []);

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLUListElement>) => {
      if (e.target !== e.currentTarget) return;
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
      const forward = (e.key === "ArrowRight") !== rtl;
      e.preventDefault();
      goTo(stepIndex(active, forward ? 1 : -1, count));
    },
    [active, count, goTo],
  );

  return { deckRef, active, goTo, onKeyDown };
}
