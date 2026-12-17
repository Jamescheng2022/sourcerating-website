"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { activeWhileScrolling, nearestIndex, stepIndex } from "@/lib/studio/v2";

// A smooth scroll that has gone quiet this long (ms) is treated as settled when
// the browser has no `scrollend` event.
const SETTLE_MS = 140;
// Before the first scroll event of a programmatic scroll arrives.
const START_MS = 450;

// Swipe deck bookkeeping. The active slide is the one whose centre is closest
// to the deck's centre, measured from bounding boxes so it is identical in LTR
// and RTL (where scrollLeft is negative).
//
// While the deck is being scrolled by code (a dot, an arrow, the sheet's
// previous/next, a hash link) the requested slide stays active until the scroll
// settles. Otherwise every card the animation passes would flash as "current"
// and a tap in that moment could open a different card than the one chosen.
export function useDeck(count: number) {
  const deckRef = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  const pendingRef = useRef<number | null>(null);
  const timerRef = useRef(0);
  const syncRef = useRef<() => void>(() => {});

  useEffect(() => {
    const deck = deckRef.current;
    if (!deck) return;
    let frame = 0;

    const measure = () => {
      const box = deck.getBoundingClientRect();
      const mid = box.left + box.width / 2;
      const centres = Array.from(deck.children).map((slide) => {
        const r = slide.getBoundingClientRect();
        return r.left + r.width / 2;
      });
      return nearestIndex(centres, mid);
    };
    const sync = () => {
      frame = 0;
      setActive(activeWhileScrolling(measure(), pendingRef.current));
    };
    syncRef.current = sync;

    const settle = () => {
      window.clearTimeout(timerRef.current);
      if (pendingRef.current === null) return;
      pendingRef.current = null;
      sync(); // reconcile with where the deck really came to rest
    };
    const onScroll = () => {
      if (pendingRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = window.setTimeout(settle, SETTLE_MS);
      }
      if (!frame) frame = window.requestAnimationFrame(sync);
    };
    // The visitor grabbing the deck takes over from a scroll started by code.
    const release = () => settle();

    deck.addEventListener("scroll", onScroll, { passive: true });
    deck.addEventListener("scrollend", settle);
    deck.addEventListener("wheel", release, { passive: true });
    deck.addEventListener("touchmove", release, { passive: true });
    return () => {
      deck.removeEventListener("scroll", onScroll);
      deck.removeEventListener("scrollend", settle);
      deck.removeEventListener("wheel", release);
      deck.removeEventListener("touchmove", release);
      window.clearTimeout(timerRef.current);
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
    const animate = smooth && !reduce && Math.abs(delta) > 1;
    window.clearTimeout(timerRef.current);
    if (animate) {
      pendingRef.current = index;
      timerRef.current = window.setTimeout(() => {
        pendingRef.current = null;
        syncRef.current();
      }, START_MS);
    } else {
      pendingRef.current = null;
    }
    deck.scrollTo({ left: deck.scrollLeft + delta, behavior: animate ? "smooth" : "auto" });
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
