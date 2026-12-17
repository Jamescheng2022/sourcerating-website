import type { StyleTag } from "@/lib/studio/catalog";
import type { ExtDict } from "@/lib/studio/ext-i18n";
import type { DemoVideo } from "@/lib/studio/demo-video";
import type { LocaleCode } from "@/lib/studio/i18n";
import type { PickDict } from "@/lib/studio/pick-i18n";
import type { V2Plan, V2Target } from "@/lib/studio/v2";

export interface V2Card {
  slug: string;
  title: string; // industry
  industryEn: string; // English industry name: the enquiry subject is read by the Studio inbox
  sub: string; // one-line positioning
  company: string; // default demo company name
  styles: StyleTag[];
  toolTitle: string;
  products: string[]; // feeds the template's calculator
  sampleHref: string; // the full sample, a sub-page of v2
  imgDesktop: string;
  imgMobile: string;
  sample?: string; // set when the screenshot is the English demo on a non-English page
}

// A small-print link under the stage: it opens a view of this page (privacy,
// photo credits), it never navigates to a classic page.
export interface V2Link {
  label: string;
  target: V2Target;
}

// Every visible string comes from the existing Studio dictionaries, so all 13
// locales (including the three RTL ones) are covered without new translations.
export interface V2Copy {
  heading: string;
  lead: string;
  deck: string;
  open: string;
  close: string;
  aiNav: string;
  enquire: string;
  prev: string;
  next: string;
  companyLabel: string;
  companyPh: string;
  langSearch: string;
  langSelect: string;
  barLabel: string;
  styles: Record<StyleTag, string>;
  // The terms shown in the pricing view only (what the subscription includes, what is
  // made on request, how payment works).
  scope: {
    title: string;
    includedT: string;
    included: string[];
    requestT: string;
    request: string[];
    payT: string;
    pay: string[];
  };
  ai: { title: string; tag: string; points: string[]; end: string; cta: string };
  video: { title: string; body: string; soon: string };
  legal: V2Link[];
  pricing: {
    title: string;
  };
  enquiry: {
    title: string;
    lead: string;
    template: string;
    cta: string;
    never: string;
    note: string;
    privacy: string;
  };
  info: { privacy: string; credits: string };
}

export interface V2Props {
  locale: LocaleCode;
  prefix: string;
  cards: V2Card[];
  copy: V2Copy;
  ext: ExtDict;
  pick: PickDict;
  video: DemoVideo | null;
  email: string;
  // English plan names, for the enquiry mail (the Studio inbox reads English).
  planNames: Record<V2Plan, string>;
  // The public launch build takes enquiries by email only; the staging build keeps the form.
  manualIntake: boolean;
}
