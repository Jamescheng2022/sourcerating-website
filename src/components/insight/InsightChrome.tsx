"use client";
import { usePathname } from "next/navigation";
import "./insight.css";

/** SR Insight (the home page, /blog and its articles) has its own header and footer; every other route keeps the site's chrome. */
export function InsightChrome({ insight, children }: { insight: React.ReactNode; children: React.ReactNode }) {
  const path = usePathname() || "";
  return path === "/" || path === "/blog" || path.startsWith("/blog/") ? insight : children;
}
