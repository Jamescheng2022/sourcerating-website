"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Globe, Search } from "lucide-react";
import { LOCALES, RTL_LOCALES, type LocaleCode } from "@/lib/studio/i18n";

export function localePath(pathname: string, target: LocaleCode): string {
  const parts = pathname.split("/").filter(Boolean);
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
export function LocaleSwitcher({ locale, searchLabel, selectLabel, variant = "nav" }: { locale: LocaleCode; searchLabel: string; selectLabel: string; variant?: "nav" | "bar" }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const current = LOCALES.find((l) => l.code === locale) ?? LOCALES[0];

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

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
      {open && (
        <div
          role="listbox"
          aria-label={selectLabel}
          style={
            variant === "bar"
              ? { position: "fixed", insetInline: 12, bottom: "calc(76px + env(safe-area-inset-bottom))", maxWidth: 420, marginInline: "auto", background: "#fff", color: "#14202b", borderRadius: 16, boxShadow: "0 -8px 40px #0007", padding: 10, zIndex: 80 }
              : { position: "absolute", insetInlineEnd: 0, top: "calc(100% + 8px)", width: 280, maxWidth: "86vw", background: "#fff", color: "#14202b", borderRadius: 14, boxShadow: "0 24px 50px #0006", padding: 10, zIndex: 60 }
          }
        >
          <label style={{ display: "flex", alignItems: "center", gap: 8, border: "1px solid #d8dee4", borderRadius: 99, padding: "8px 12px", marginBottom: 8 }}>
            <Search size={15} aria-hidden />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchLabel}
              aria-label={searchLabel}
              style={{ border: 0, outline: "none", width: "100%", fontSize: 14, background: "transparent" }}
            />
          </label>
          <ul style={{ listStyle: "none", margin: 0, padding: 0, maxHeight: variant === "bar" ? "min(50vh, 320px)" : 320, overflowY: "auto" }}>
            {filtered.map((l) => (
              <li key={l.code}>
                <button
                  type="button"
                  role="option"
                  aria-selected={l.code === locale}
                  onClick={() => go(l.code)}
                  style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", textAlign: "start", padding: "11px 12px", borderRadius: 9, border: 0, background: l.code === locale ? "#eef3f6" : "transparent", cursor: "pointer", fontSize: 15, minHeight: 44 }}
                >
                  <span lang={l.code} dir={RTL_LOCALES.includes(l.code) ? "rtl" : "ltr"} style={{ flex: 1 }}>{l.native}</span>
                  {l.code === locale ? <Check size={16} aria-hidden /> : null}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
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
