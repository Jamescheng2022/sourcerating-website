"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { ArrowUpRight, X } from "lucide-react";

// Long supporting text (scope, extras, payment) lives in a drawer instead of the
// page flow. The content is part of the prerendered HTML; the drawer is a native
// <dialog>, so focus is trapped, Escape closes it and the page behind is inert.
// A link to `#<id>` (header, menu, footer) opens it, and closing clears the hash
// so the same link works again. On phones it is a bottom sheet, on desktop a
// side panel; both use logical properties and mirror under dir="rtl".
export function InfoDrawer({
  id,
  title,
  trigger,
  closeLabel,
  children,
}: {
  id: string;
  title: string;
  trigger: string;
  closeLabel: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dlg = ref.current;
    if (!dlg) return;
    const sync = () => {
      if (window.location.hash === `#${id}` && !dlg.open && typeof dlg.showModal === "function") dlg.showModal();
    };
    const onClose = () => {
      if (window.location.hash === `#${id}`) {
        window.history.replaceState(null, "", window.location.pathname + window.location.search);
      }
    };
    sync();
    window.addEventListener("hashchange", sync);
    dlg.addEventListener("close", onClose);
    return () => {
      window.removeEventListener("hashchange", sync);
      dlg.removeEventListener("close", onClose);
    };
  }, [id]);

  function open() {
    const dlg = ref.current;
    if (dlg && !dlg.open && typeof dlg.showModal === "function") dlg.showModal();
  }
  function close() {
    ref.current?.close();
  }

  return (
    <>
      <button type="button" className="id-trigger" onClick={open} aria-haspopup="dialog">
        <span>{trigger}</span>
        <ArrowUpRight size={16} aria-hidden="true" />
      </button>
      <dialog
        ref={ref}
        id={id}
        className="id-dialog"
        aria-labelledby={`${id}-title`}
        onClick={(e) => {
          // A click on the backdrop lands on the <dialog> element itself.
          if (e.target === e.currentTarget) close();
        }}
      >
        <div className="id-panel">
          <header className="id-head">
            <h2 id={`${id}-title`}>{title}</h2>
            <button type="button" className="id-close" onClick={close} aria-label={closeLabel}>
              <X size={20} aria-hidden="true" />
            </button>
          </header>
          <div className="id-body">{children}</div>
        </div>
      </dialog>
    </>
  );
}
