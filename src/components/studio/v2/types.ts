import type { StyleTag } from "@/lib/studio/catalog";
import type { ExtDict } from "@/lib/studio/ext-i18n";
import type { DemoVideo } from "@/lib/studio/demo-video";
import type { LocaleCode } from "@/lib/studio/i18n";

export interface V2Card {
  slug: string;
  title: string; // industry
  sub: string; // one-line positioning
  company: string; // default demo company name
  styles: StyleTag[];
  toolTitle: string;
  products: string[]; // feeds the template's calculator
  demoHref: string;
  requestHref: string;
  imgDesktop: string;
  imgMobile: string;
  sample?: string; // set when the screenshot is the English demo on a non-English page
}

export interface V2Link {
  label: string;
  href: string;
  // True for pages that should offer the way back to this v2 preview (?from=v2).
  v2?: boolean;
}

// Every visible string comes from the existing Studio dictionaries, so all 13
// locales (including the three RTL ones) are covered without new translations.
export interface V2Copy {
  heading: string;
  lead: string;
  deck: string;
  open: string;
  close: string;
  menu: string;
  enquire: string;
  prev: string;
  next: string;
  companyLabel: string;
  companyPh: string;
  langSearch: string;
  langSelect: string;
  barLabel: string;
  styles: Record<StyleTag, string>;
  scope: {
    title: string;
    includedT: string;
    included: string[];
    requestT: string;
    request: string[];
    note: string;
    payT: string;
    pay: string[];
  };
  ai: { title: string; tag: string; body: string };
  video: { title: string; body: string; soon: string };
  links: V2Link[];
}

export interface V2Props {
  locale: LocaleCode;
  prefix: string;
  cards: V2Card[];
  copy: V2Copy;
  ext: ExtDict;
  video: DemoVideo | null;
}
