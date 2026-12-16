import type { TemplateSlug } from "./core";
import type { StudioDict } from "./i18n";
import type { ExtDict } from "./ext-i18n";

// Feed metadata for the six demo templates: aesthetic tags, the interactive
// tool each demo carries, and the palette its tool tile uses in the feed.

export type StyleTag = "light" | "dark" | "minimal" | "bold" | "editorial" | "app";
export const STYLE_TAGS: StyleTag[] = ["light", "dark", "minimal", "bold", "editorial", "app"];

export const FEED_ORDER: TemplateSlug[] = [
  "construction-steel",
  "engineering-testing",
  "industrial-equipment",
  "building-materials-precast",
  "trading",
  "professional-services",
];

export const TEMPLATE_STYLES: Record<TemplateSlug, StyleTag[]> = {
  "engineering-testing": ["light", "minimal"],
  "industrial-equipment": ["dark", "app"],
  trading: ["light", "bold"],
  "professional-services": ["light", "editorial", "minimal"],
  "construction-steel": ["dark", "bold"],
  "building-materials-precast": ["light", "app"],
};

export const TOOL_KEY: Record<TemplateSlug, keyof ExtDict> = {
  "engineering-testing": "tEt",
  "industrial-equipment": "tIe",
  trading: "tTr",
  "construction-steel": "tCs",
  "building-materials-precast": "tPc",
  "professional-services": "tPs",
};

// Universal engineering designations shown on the tool tiles (model numbers,
// standards, units): never translated, always rendered left-to-right.
export const TOOL_READOUT: Record<TemplateSlug, string> = {
  "engineering-testing": "ISO 6892-1 · 25 °C",
  "industrial-equipment": "NF-V850 · 10,000 rpm",
  trading: "40'HC · 26.5 t",
  "construction-steel": "HEB 300 · 117 kg/m",
  "building-materials-precast": "HC320 · 10.5 m",
  "professional-services": "3 × 5 d",
};

export const TOOL_PALETTE: Record<TemplateSlug, { bg: string; fg: string; accent: string }> = {
  "engineering-testing": { bg: "#ffffff", fg: "#111111", accent: "#ff4d00" },
  "industrial-equipment": { bg: "#060b12", fg: "#e6f1fa", accent: "#38bdf8" },
  trading: { bg: "#f4f4f2", fg: "#141414", accent: "#d92323" },
  "construction-steel": { bg: "#141414", fg: "#f5f5f5", accent: "#f5b301" },
  "building-materials-precast": { bg: "#eef4ff", fg: "#16202b", accent: "#2563eb" },
  "professional-services": { bg: "#f6f3ea", fg: "#1f2a25", accent: "#1c5c46" },
};

export const FEED_PHOTO: Record<TemplateSlug, string> = {
  "engineering-testing": "/assets/photography/86382741.jpg",
  "industrial-equipment": "/images/blog/machinery-fat-automated-packing-station-desktop.jpg",
  trading: "/images/blog/coc-mill-sheet-steel-coils-desktop.jpg",
  "construction-steel": "/images/blog/bolted-joint-bridge-structural-steel-desktop.jpg",
  "building-materials-precast": "/assets/photography/71696178.jpg",
  "professional-services": "/assets/photography/80266869.jpg",
};

export function industryLabel(dict: StudioDict, slug: TemplateSlug): string {
  switch (slug) {
    case "engineering-testing": return dict.indEngineering;
    case "industrial-equipment": return dict.indEquipment;
    case "trading": return dict.indTrading;
    case "construction-steel": return dict.indConstruction;
    case "building-materials-precast": return dict.indPrecast;
    default: return dict.indAdvisory;
  }
}

export function styleLabel(ext: ExtDict, tag: StyleTag): string {
  return { light: ext.sLight, dark: ext.sDark, minimal: ext.sMinimal, bold: ext.sBold, editorial: ext.sEditorial, app: ext.sApp }[tag];
}
