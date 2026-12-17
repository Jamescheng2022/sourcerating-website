"use client";

import Link from "next/link";
import { useEffect } from "react";
import { LOCALES } from "@/lib/studio/i18n";
import { v2Path } from "@/lib/studio/v2";
import "../studio.css";

// /studio/v2 has no language in the path: send the visitor to their stored
// language (or English), like /studio does for the classic page.
export default function StudioV2RootPage() {
  useEffect(() => {
    let target = "en";
    try {
      const stored = window.localStorage.getItem("sr-studio-locale");
      if (stored && LOCALES.some((l) => l.code === stored)) target = stored;
    } catch { /* ignore */ }
    window.location.replace(v2Path(target) + window.location.search + window.location.hash);
  }, []);

  return (
    <div className="ws-page" style={{ padding: "80px 20px", textAlign: "center" }}>
      <p style={{ fontWeight: 700 }}>SourceRating Studio</p>
      <p style={{ marginTop: 10 }}>
        <Link href={v2Path("en")} style={{ textDecoration: "underline", textUnderlineOffset: 4 }}>English</Link>
      </p>
    </div>
  );
}
