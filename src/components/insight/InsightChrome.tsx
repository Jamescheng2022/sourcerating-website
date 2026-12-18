"use client";
import { usePathname } from "next/navigation";
import "./insight.css";

/** SR Insight (/blog and its articles) has its own header and footer; every other page keeps the site's. */
export function InsightChrome({ insight, children }: { insight: React.ReactNode; children: React.ReactNode }) {
  const path = usePathname() || "";
  return path === "/blog" || path.startsWith("/blog/") ? insight : children;
}
