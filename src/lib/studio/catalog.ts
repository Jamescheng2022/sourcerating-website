import type { TemplateSlug } from "./core";
import type { StudioDict } from "./i18n";
import type { ExtDict } from "./ext-i18n";

// Feed metadata for the six demo templates: aesthetic tags and the interactive
// tool each demo carries.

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
