"use client";

import Link from "next/link";
import { useEffect } from "react";
import { LOCALES, type LocaleCode } from "@/lib/studio/i18n";
import { localePath } from "@/components/studio/LocaleSwitcher";
import "./studio.css";

// NOTE: this file intentionally has no server metadata export conflicts —
// client components cannot export metadata, so canonical metadata lives on
// the locale routes. This shell only routes /studio → stored locale or EN.

export default function StudioRootPage() {
  useEffect(() => {
    let target: LocaleCode = "en";
    try {
      const stored = window.localStorage.getItem("sr-studio-locale");
      if (stored && LOCALES.some((l) => l.code === stored)) target = stored as LocaleCode;
    } catch { /* ignore */ }
    window.location.replace(localePath(window.location.pathname, target));
  }, []);

  return (
    <div className="ws-page" style={{ padding: "80px 20px", textAlign: "center" }}>
      <p style={{ fontWeight: 700 }}>SourceRating Studio</p>
      <p style={{ marginTop: 10 }}>
        <Link href="/studio/en" style={{ textDecoration: "underline", textUnderlineOffset: 4 }}>English</Link>
        {" · "}
        <Link href="/studio/ar" lang="ar" style={{ textDecoration: "underline", textUnderlineOffset: 4 }}>العربية</Link>
        {" · "}
        <Link href="/studio/fa" lang="fa" style={{ textDecoration: "underline", textUnderlineOffset: 4 }}>فارسی</Link>
        {" · "}
        <Link href="/studio/ru" lang="ru" style={{ textDecoration: "underline", textUnderlineOffset: 4 }}>Русский</Link>
      </p>
    </div>
  );
}
