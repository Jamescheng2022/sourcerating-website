"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

export interface MobileMenuLink {
  label: string;
  href: string;
  external?: boolean;
}

export function MobileMenu({ links, menuLabel, closeLabel }: { links: MobileMenuLink[]; menuLabel: string; closeLabel: string }) {
  const [open, setOpen] = useState(false);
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
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="st-mobile-menu">
      <button
        ref={btnRef}
        type="button"
        aria-expanded={open}
        aria-controls="studio-mobile-panel"
        aria-label={open ? closeLabel : menuLabel}
        onClick={() => setOpen((v) => !v)}
        className="st-menu-btn"
      >
        {open ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
        <span className="st-menu-label">{open ? closeLabel : menuLabel}</span>
      </button>
      {open && (
        <div id="studio-mobile-panel" ref={panelRef} className="st-menu-panel">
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
