import { FEED_ORDER, STYLE_TAGS, TEMPLATE_STYLES, TOOL_KEY, industryLabel, styleLabel } from "@/lib/studio/catalog";
import { STUDIO_TEMPLATES } from "@/lib/studio/core";
import { getDemoContent } from "@/lib/studio/demo-i18n";
import { DEMO_VIDEO } from "@/lib/studio/demo-video";
import { getExt } from "@/lib/studio/ext-i18n";
import { getGrowth } from "@/lib/studio/growth-i18n";
import { getDict, type LocaleCode } from "@/lib/studio/i18n";
import { getPick } from "@/lib/studio/pick-i18n";
import { siteConfig } from "@/data/site-config";
import { v2SamplePath } from "@/lib/studio/v2";
import type { V2Card, V2Copy, V2Props } from "./types";
import { V2Experience } from "./V2Experience";

// The public launch build takes enquiries by email only; the staging build keeps the form.
const MANUAL_INTAKE = process.env.NEXT_PUBLIC_STUDIO_MANUAL_INTAKE === "1";

// Assembles the v2 experience from the existing Studio dictionaries: no new
// copy is introduced, so every locale (and RTL) is covered.
export function buildV2Props(locale: LocaleCode): V2Props {
  const t = getDict(locale);
  const ext = getExt(locale);
  const g = getGrowth(locale);
  const prefix = `/studio/${locale}`;
  const sampleTag = locale === "en" ? undefined : ext.cardEn;
  const en = getExt("en");

  const cards: V2Card[] = FEED_ORDER.map((slug) => {
    const tpl = STUDIO_TEMPLATES.find((x) => x.slug === slug)!;
    const content = getDemoContent(locale, slug);
    return {
      slug,
      title: industryLabel(t, slug),
      industryEn: tpl.industryEn,
      sub: content.tagline,
      company: tpl.demoCompany.replace(" (demo)", ""),
      styles: TEMPLATE_STYLES[slug],
      toolTitle: String(ext[TOOL_KEY[slug]]),
      products: content.products,
      sampleHref: v2SamplePath(locale, slug),
      imgDesktop: `/studio-previews/${slug}-desktop.jpg`,
      imgMobile: `/studio-previews/${slug}-mobile.jpg`,
      sample: sampleTag,
    };
  });

  const copy: V2Copy = {
    heading: ext.feedTitle,
    lead: g.feedLead,
    deck: ext.feedTitle,
    open: g.swOpen,
    close: g.swClose,
    aiNav: g.aiNav,
    enquire: t.dEnquire,
    prev: t.navTemplates,
    next: t.navTemplates,
    companyLabel: ext.companyLabel,
    companyPh: ext.companyPh,
    langSearch: t.langSearch,
    langSelect: t.langSelect,
    barLabel: ext.aSections,
    styles: Object.fromEntries(STYLE_TAGS.map((tag) => [tag, styleLabel(ext, tag)])) as V2Copy["styles"],
    scope: {
      title: g.termsT,
      includedT: g.gSubT,
      included: [g.gS1, g.gS2, g.gS3, g.gS4],
      requestT: g.gReqT,
      request: [g.gR1, g.gR2, g.gR3, g.gR4],
      payT: g.bT,
      pay: [g.bP1, g.bP2, g.bP3, g.bP4],
    },
    ai: { title: g.tSupport, tag: g.gAiTag, points: [g.aiP1, g.aiP2, g.aiP3], end: g.aiEnd, cta: t.dEnquire },
    video: { title: g.vTitle, body: g.vBody, soon: g.vSoon },
    // AI & Video, Pricing and the enquiry are in the top bar and the phone bar; only the
    // small print sits under the stage. Every entry opens a view of the v2 page.
    legal: [
      { label: t.navPrivacy, target: { kind: "info", page: "privacy" } },
      { label: t.creditsLink, target: { kind: "info", page: "credits" } },
    ],
    pricing: { title: t.navPricing },
    enquiry: { title: t.fTitle, lead: t.mailSend, template: t.fTemplate, cta: t.mailCta, never: t.mailNever, note: t.mailNote, privacy: t.privTitle },
    info: { privacy: t.privTitle, credits: t.creditsTitle },
  };

  const planNames: V2Props["planNames"] = { launch: en.pk1, export: en.pk2, global: en.pk3, maintenance: en.pkM };
  return { locale, prefix, cards, copy, ext, pick: getPick(locale), video: DEMO_VIDEO, email: siteConfig.contact.email, planNames, manualIntake: MANUAL_INTAKE };
}

export function StudioV2({ locale }: { locale: LocaleCode }) {
  return <V2Experience {...buildV2Props(locale)} />;
}
