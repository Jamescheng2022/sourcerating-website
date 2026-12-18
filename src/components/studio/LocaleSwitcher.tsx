"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Globe, Search } from "lucide-react";
import { LOCALES, RTL_LOCALES, localeDir, type LocaleCode } from "@/lib/studio/i18n";

export function localePath(pathname: string, target: LocaleCode): string {
  const parts = pathname.split("/").filter(Boolean);
  // "/" is SR Studio's English home; its other languages are the v2 pages.
  if (!parts.length) return target === "en" ? "/" : `/studio/${target}/v2`;
  // parts[0] === 'studio'
  if (parts.length >= 2 && (LOCALES.some((l) => l.code === parts[1]))) {
    parts[1] = target;
    return "/" + parts.join("/");
  }
  // /studio/v2 (no language yet) and the language-less demo/request routes.
  if (parts[1] === "demo" || parts[1] === "request" || parts[1] === "v2") {
    parts.splice(1, 0, target);
    return "/" + parts.join("/");
  }
  return `/studio/${target}`;
}

// `variant="bar"` is the phone bottom-bar version: the list opens upward as a
// full-width sheet above the bar instead of a dropdown under the header.
//
// The bar version renders its list in a portal on <body>. Left inside the bar it
// broke twice: the bar's `ul` has a backdrop-filter, which makes it the containing
// block of `position: fixed` children (the sheet was placed relative to the bar,
// not the screen), and the bar's descendant rules (`.v2-bar ul` is a flex row,
// `.v2-bar button` a 11px column with hidden overflow, `.v2-bar li` shares one row)
// squeezed the 13 languages into 13 sliver columns, leaving only the tick visible.
// `brand` is the SR Studio v2 palette (graphite text, daylight surface, cobalt selection); the
// default keeps the classic Studio pages exactly as they were.
export function LocaleSwitcher({ locale, searchLabel, selectLabel, variant = "nav", brand = false }: { locale: LocaleCode; searchLabel: string; selectLabel: string; variant?: "nav" | "bar"; brand?: boolean }) {
  const pal = brand
    ? { surface: "#FDFCF9", text: "#18202A", line: "rgba(24, 32, 42, 0.16)", pick: "rgba(29, 95, 214, 0.08)", pickText: "#1D5FD6" }
    : { surface: "#fff", text: "#14202b", line: "#d8dee4", pick: "#eef3f6", pickText: "#14202b" };
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const current = LOCALES.find((l) => l.code === locale) ?? LOCALES[0];

  useEffect(() => {
    if (!open) return;
    function onDoc(e: PointerEvent) {
      const target = e.target as Node;
      // The list may live in a portal, outside the root: both count as "inside".
      if (rootRef.current?.contains(target) || popRef.current?.contains(target)) return;
      setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function go(code: LocaleCode) {
    try {
      window.localStorage.setItem("sr-studio-locale", code);
    } catch { /* private mode */ }
    // Keep the query (?from=v2, company) and the hash (#try-<template>, #menu):
    // switching language must not drop an open view or the way back to v2.
    window.location.assign(localePath(window.location.pathname, code) + window.location.search + window.location.hash);
  }

  const filtered = LOCALES.filter(
    (l) => l.native.toLowerCase().includes(query.toLowerCase()) || l.code.includes(query.toLowerCase()),
  );

  const popup = (
    <div
      ref={popRef}
      className={brand ? "st-lang-pop v2-lang-pop" : "st-lang-pop"}
      dir={localeDir(locale)}
      style={
        variant === "bar"
          ? { position: "fixed", insetInline: 12, bottom: "calc(76px + env(safe-area-inset-bottom))", maxWidth: 420, marginInline: "auto", background: pal.surface, color: pal.text, borderRadius: 16, boxShadow: "0 -8px 40px #0007", padding: 10, zIndex: 80, boxSizing: "border-box" }
          : { position: "absolute", insetInlineEnd: 0, top: "calc(100% + 8px)", width: 280, maxWidth: "86vw", background: pal.surface, color: pal.text, borderRadius: 14, boxShadow: "0 24px 50px #0006", padding: 10, zIndex: 60, boxSizing: "border-box" }
      }
    >
      <label style={{ display: "flex", alignItems: "center", gap: 8, border: `1px solid ${pal.line}`, borderRadius: 99, padding: "8px 12px", marginBottom: 8 }}>
        <Search size={15} aria-hidden />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={searchLabel}
          aria-label={searchLabel}
          style={{ border: 0, outline: "none", width: "100%", fontSize: 16, background: "transparent", color: "inherit" }}
        />
      </label>
      <ul role="listbox" aria-label={selectLabel} style={{ display: "block", listStyle: "none", margin: 0, padding: 0, maxHeight: variant === "bar" ? "min(50dvh, 340px)" : 320, overflowY: "auto", overscrollBehavior: "contain" }}>
        {filtered.map((l) => (
          <li key={l.code} role="presentation" style={{ display: "block", width: "auto", flex: "none" }}>
            <button
              type="button"
              role="option"
              aria-selected={l.code === locale}
              onClick={() => go(l.code)}
              style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: 10, width: "100%", textAlign: "start", padding: "11px 12px", borderRadius: 9, border: 0, background: l.code === locale ? pal.pick : "transparent", color: l.code === locale ? pal.pickText : pal.text, cursor: "pointer", fontSize: 15, fontWeight: 500, lineHeight: 1.3, minHeight: 44, overflow: "visible" }}
            >
              <span lang={l.code} dir={RTL_LOCALES.includes(l.code) ? "rtl" : "ltr"} style={{ flex: 1, minWidth: 0 }}>{l.native}</span>
              {l.code === locale ? <Check size={16} aria-hidden /> : null}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <div ref={rootRef} className={variant === "bar" ? "st-lang st-lang-bar" : "st-lang"} style={variant === "bar" ? undefined : { position: "relative" }}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={selectLabel}
        onClick={() => setOpen((v) => !v)}
        className="st-lang-btn"
      >
        <Globe size={16} aria-hidden />
        <span lang={locale} className="st-lang-name">{current.native}</span>
        <ChevronDown size={15} aria-hidden className="st-lang-chev" />
      </button>
      {open && (variant === "bar" ? createPortal(popup, document.body) : popup)}
    </div>
  );
}

export function useStoredLocaleRedirect() {
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem("sr-studio-locale");
      if (stored && stored !== "en" && LOCALES.some((l) => l.code === stored)) {
        window.location.replace(localePath(window.location.pathname, stored as LocaleCode));
      }
    } catch { /* ignore */ }
  }, []);
}
