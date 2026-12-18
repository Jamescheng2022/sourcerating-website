import type { TemplateSlug } from "./core";

// Chinese has no spaces, so a browser may break a headline inside a word. These mark the
// places where each sample tagline may wrap; joined, each entry is the tagline itself.
export const ZH_TAGLINE_PHRASES: Record<TemplateSlug, string[]> = {
  "engineering-testing": ["实验室检测、", "检验与校准。"],
  "industrial-equipment": ["为不停产的", "生产线", "而造的机器。"],
  trading: ["采购、", "检验、", "发运，", "一站完成。"],
  "construction-steel": ["从炉号到现场，", "全程可追溯的", "钢构件。"],
  "building-materials-precast": ["严格按图纸", "浇筑的", "预制构件。"],
  "professional-services": ["清晰的建议、", "有据的决策，", "不绕弯。"],
};

/** The phrases to wrap between, or the whole text when the copy no longer matches them. */
export function taglinePhrases(locale: string, slug: TemplateSlug, text: string): string[] {
  const parts = ZH_TAGLINE_PHRASES[slug];
  return locale === "zh" && parts.join("") === text ? parts : [text];
}
