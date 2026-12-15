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
  if (parts[1] === "demo" || parts[1] === "request") {
    parts.splice(1, 0, target);
    return "/" + parts.join("/");
  }
  return `/studio/${target}`;
}

export function LocaleSwitcher({ locale, searchLabel, selectLabel }: { locale: LocaleCode; searchLabel: string; selectLabel: string }) {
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
    window.location.assign(localePath(window.location.pathname, code) + window.location.search);
  }

  const filtered = LOCALES.filter(
    (l) => l.native.toLowerCase().includes(query.toLowerCase()) || l.code.includes(query.toLowerCase()),
  );

  return (
    <div ref={rootRef} style={{ position: "relative" }}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={selectLabel}
        onClick={() => setOpen((v) => !v)}
        style={{ display: "inline-flex", alignItems: "center", gap: 7, minHeight: 44, padding: "9px 13px", borderRadius: 99, border: "1px solid #ffffff55", color: "#fff", background: "transparent", fontWeight: 700, fontSize: 14, cursor: "pointer" }}
      >
        <Globe size={16} aria-hidden />
        <span lang={locale}>{current.native}</span>
        <ChevronDown size={15} aria-hidden />
      </button>
      {open && (
        <div
          role="listbox"
          aria-label={selectLabel}
          style={{ position: "absolute", insetInlineEnd: 0, top: "calc(100% + 8px)", width: 280, maxWidth: "86vw", background: "#fff", color: "#14202b", borderRadius: 14, boxShadow: "0 24px 50px #0006", padding: 10, zIndex: 60 }}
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
          <ul style={{ listStyle: "none", margin: 0, padding: 0, maxHeight: 320, overflowY: "auto" }}>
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
