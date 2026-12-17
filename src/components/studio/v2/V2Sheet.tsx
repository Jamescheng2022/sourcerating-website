"use client";

import { useEffect, useRef, type ReactNode } from "react";

// Controlled native <dialog>: focus is trapped, Escape closes it, the page
// behind is inert and the browser returns focus to the control that opened it.
// Children are mounted only while open when `lazy` is set, so a template's
// calculator starts fresh and costs nothing until it is opened.
export function V2Sheet({
  open,
  onClose,
  labelledBy,
  className,
  lazy = false,
  children,
}: {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  className: string;
  lazy?: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  // Only a close the visitor started (Escape, the backdrop, the close button) is reported. A sheet
  // that closes because another one replaced it must not close its replacement.
  const openRef = useRef(open);

  useEffect(() => {
    openRef.current = open;
    const dlg = ref.current;
    if (!dlg || typeof dlg.showModal !== "function") return;
    if (open && !dlg.open) {
      dlg.showModal();
      // Start on the scrolling content, not on the first button, so no focus
      // ring appears on the close control and the arrow keys scroll straight away.
      dlg.querySelector<HTMLElement>("[data-v2-focus]")?.focus({ preventScroll: true });
    } else if (!open && dlg.open) dlg.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={`v2-sheet ${className}`}
      aria-labelledby={labelledBy}
      onClose={() => {
        if (openRef.current) onClose();
      }}
      onClick={(e) => {
        // A click on the backdrop lands on the <dialog> element itself.
        if (e.target === e.currentTarget) ref.current?.close();
      }}
    >
      {lazy && !open ? null : children}
    </dialog>
  );
}
