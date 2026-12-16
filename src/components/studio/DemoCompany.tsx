"use client";

import { useSyncExternalStore } from "react";

const KEY = "sr-studio-company";
const noop = () => () => {};

// The visitor's own company name, if they typed one in the feed (?company=...
// or the session value). Read on the client only; the static export renders
// the fictional name and the swap happens after hydration.
function readCompany(): string {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get("company")?.trim().slice(0, 60);
    if (fromUrl) {
      window.sessionStorage.setItem(KEY, fromUrl);
      return fromUrl;
    }
    return window.sessionStorage.getItem(KEY) || "";
  } catch {
    return "";
  }
}

export function DemoCompany({ name }: { name: string }) {
  const custom = useSyncExternalStore(noop, readCompany, () => "");
  return <bdi>{custom || name}</bdi>;
}
