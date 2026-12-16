"use client";

import { useLayoutEffect } from "react";

// The root layout is shared with the whole site and renders <html lang="en">.
// A localized Studio route sets its own language and direction on the document
// element too (the page wrapper already carries them), so scrollbars, form
// controls, text selection and screen readers follow the page language. The
// previous values are restored when the route unmounts.
export function DocumentLocale({ lang, dir }: { lang: string; dir: "ltr" | "rtl" }) {
  useLayoutEffect(() => {
    const root = document.documentElement;
    const prev = { lang: root.getAttribute("lang"), dir: root.getAttribute("dir") };
    root.setAttribute("lang", lang);
    root.setAttribute("dir", dir);
    return () => {
      if (prev.lang === null) root.removeAttribute("lang");
      else root.setAttribute("lang", prev.lang);
      if (prev.dir === null) root.removeAttribute("dir");
      else root.setAttribute("dir", prev.dir);
    };
  }, [lang, dir]);
  return null;
}
