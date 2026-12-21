"use client";
import { usePathname } from "next/navigation";
import "./insight.css";

/** Every public route uses the SR Insight masthead; Studio keeps its own chrome and hides the fallback site chrome. */
export function InsightChrome({ insight, children }: { insight: React.ReactNode; children: React.ReactNode }) {
  const path = usePathname() || "";
  return path === "/studio" || path.startsWith("/studio/") ? children : insight;
}
