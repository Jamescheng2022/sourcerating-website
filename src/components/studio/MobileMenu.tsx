"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

export interface MobileMenuLink {
  label: string;
  href: string;
  external?: boolean;
}

// `variant="bar"` is the phone bottom-bar version: the button sits in the thumb
// zone and the links open upward as a sheet above the bar, like the language
// picker, instead of a dropdown under the header.
export function MobileMenu({ links, menuLabel, closeLabel, variant = "nav" }: { links: MobileMenuLink[]; menuLabel: string; closeLabel: string; variant?: "nav" | "bar" }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const first = panelRef.current?.querySelector<HTMLElement>("a, button");
    first?.focus();
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        btnRef.current?.focus();
      }
    }
    function onDoc(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDoc);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDoc);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={variant === "bar" ? "st-mobile-menu st-menu-bar" : "st-mobile-menu"}>
      <button
        ref={btnRef}
        type="button"
        aria-expanded={open}
        aria-controls={`studio-mobile-panel-${variant}`}
        aria-label={open ? closeLabel : menuLabel}
        onClick={() => setOpen((v) => !v)}
        className="st-menu-btn"
      >
        {open ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
        <span className="st-menu-label">{open ? closeLabel : menuLabel}</span>
      </button>
      {open && (
        <div id={`studio-mobile-panel-${variant}`} ref={panelRef} className="st-menu-panel">
          <nav aria-label={menuLabel}>
            {links.map((link) =>
              link.href.startsWith("#") || link.external ? (
                <a key={link.label} href={link.href} onClick={() => setOpen(false)}>{link.label}</a>
              ) : (
                <Link key={link.label} href={link.href} onClick={() => setOpen(false)}>{link.label}</Link>
              ),
            )}
          </nav>
        </div>
      )}
    </div>
  );
}
