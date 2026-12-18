import { FEED_ORDER, STYLE_TAGS, TEMPLATE_STYLES, TOOL_KEY, industryLabel, styleLabel } from "@/lib/studio/catalog";
import { STUDIO_TEMPLATES } from "@/lib/studio/core";
import { getDemoContent } from "@/lib/studio/demo-i18n";
import { DEMO_VIDEO } from "@/lib/studio/demo-video";
import { formatUsd, PRICES } from "@/lib/studio/cart";
import { getCart } from "@/lib/studio/cart-i18n";
import { getExt } from "@/lib/studio/ext-i18n";
import { getGrowth } from "@/lib/studio/growth-i18n";
import { getDict, type LocaleCode } from "@/lib/studio/i18n";
import { siteConfig } from "@/data/site-config";
import { v2SamplePath } from "@/lib/studio/v2";
import { getV2Words, withPrice } from "@/lib/studio/v2-copy";
import type { V2Card, V2Copy, V2Props } from "./types";
import { V2Experience } from "./V2Experience";

// The public launch build takes enquiries by email only; the staging build keeps the form.
const MANUAL_INTAKE = process.env.NEXT_PUBLIC_STUDIO_MANUAL_INTAKE === "1";

// Assembles the v2 experience from the Studio dictionaries (the v2-only words are in
// v2-copy.ts), so every locale (and RTL) is covered.
export function buildV2Props(locale: LocaleCode): V2Props {
  const t = getDict(locale);
  const ext = getExt(locale);
  const g = getGrowth(locale);
  const prefix = `/studio/${locale}`;
  const sampleTag = locale === "en" ? undefined : ext.cardEn;
  const en = getExt("en");
  const more = getV2Words(locale);
  const price = formatUsd(PRICES.base);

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
    deck: t.navTemplates,
    open: g.swOpen,
    close: g.swClose,
    aiNav: g.aiNav,
    enquire: more.freePreview,
    fromNav: withPrice(more.fromNav, price),
    fromBar: withPrice(more.fromBar, price),
    viewSample: more.viewSample,
    prev: t.navTemplates,
    next: t.navTemplates,
    companyLabel: ext.companyLabel,
    companyPh: ext.companyPh,
    langSearch: t.langSearch,
    langSelect: t.langSelect,
    barLabel: ext.aSections,
    styles: Object.fromEntries(STYLE_TAGS.map((tag) => [tag, styleLabel(ext, tag)])) as V2Copy["styles"],
    ai: { updates: { title: g.smUpT, body: g.smUpB }, assistant: { title: g.smAiT, body: g.smAiB }, tag: g.gAiTag, end: g.aiEnd, cta: t.dEnquire },
    video: { title: g.vTitle, body: g.vBody, soon: g.vSoon },
    // Smart site, Pricing and the enquiry are in the top bar and the phone bar; only the
    // small print sits under the stage. Every entry opens a view of the v2 page.
    legal: [
      { label: t.navPrivacy, target: { kind: "info", page: "privacy" } },
      { label: t.creditsLink, target: { kind: "info", page: "credits" } },
    ],
    pricing: { title: t.navPricing },
    enquiry: { title: t.fTitle, lead: more.enquiryLead, template: t.fTemplate, cta: t.mailCta, contact: t.fPhone, never: t.mailNever, note: t.mailNote, privacy: t.privTitle },
    info: { privacy: t.privTitle, credits: t.creditsTitle },
    langIncluded: more.langIncluded,
    domainSent: more.domainSent,
  };

  const styleNamesEn = Object.fromEntries(STYLE_TAGS.map((tag) => [tag, styleLabel(en, tag)])) as V2Props["styleNamesEn"];
  return { locale, prefix, cards, copy, ext, cart: getCart(locale), video: DEMO_VIDEO, email: siteConfig.contact.email, styleNamesEn, manualIntake: MANUAL_INTAKE };
}

export function StudioV2({ locale }: { locale: LocaleCode }) {
  return <V2Experience {...buildV2Props(locale)} />;
}
