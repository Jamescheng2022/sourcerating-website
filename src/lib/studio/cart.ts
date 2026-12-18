// Pure pricing logic for the Studio v2 configurator: one starting price in US dollars,
// a list of add-ons that add up live, and the enquiry text built from the choices.
// Kept free of React and of path aliases so `node --test` can import it directly.
//
// Every amount is USD, for every visitor and every page language. There is no
// market or currency switch: a visitor never sees two prices for the same thing.

export const CART_CURRENCY = "USD";

export const PRICES = {
  base: 890,
  pages: 250,
  langCommon: 120,
  langRtl: 150,
  brochure: 190,
  video: 250,
  bundle: 100, // taken off when brochure and video are both chosen
  emailForward: 49,
  emailFull: 99,
  care: 390, // per year, optional
} as const;

// The base price already includes the visitor's local language + English, plus Chinese free at
// launch: 2 languages when the local language is English or Chinese, otherwise 3. The language
// steppers count the languages ADDED beyond those, so they never say "from the 3rd".
export const INCLUDED_LANGS_MIN = 2;
export const INCLUDED_LANGS_MAX = 3;
export const MAX_EXTRA_LANGS = 5;

export const EMAIL_CHOICES = ["none", "forward", "full"] as const;
export type EmailChoice = (typeof EMAIL_CHOICES)[number];

export const DOMAIN_MODES = ["new", "own", "later"] as const;
export type DomainMode = (typeof DOMAIN_MODES)[number];

export interface DomainChoice {
  mode: DomainMode;
  // Typed by the visitor: a preferred new address, or the address they already own.
  typed: string;
  // A suggestion the visitor tapped (only possible when the live lookup is configured).
  picked: string;
}

export interface CartState {
  pages: boolean;
  langCommon: number;
  langRtl: number;
  brochure: boolean;
  video: boolean;
  // The look the brochure / video should follow: the chosen website template, optionally one of its style tags.
  styleTag: string;
  email: EmailChoice;
  domain: DomainChoice;
  care: boolean;
  aiNotify: boolean;
}

export const EMPTY_CART: CartState = {
  pages: false,
  langCommon: 0,
  langRtl: 0,
  brochure: false,
  video: false,
  styleTag: "",
  email: "none",
  domain: { mode: "later", typed: "", picked: "" },
  care: false,
  aiNotify: false,
};

export type CartLineKey = "base" | "pages" | "langCommon" | "langRtl" | "brochure" | "video" | "bundle" | "email";

export interface CartLine {
  key: CartLineKey;
  amount: number; // negative for the bundle saving
  qty: number;
}

export interface CartTotals {
  lines: CartLine[];
  oneTime: number;
  yearly: number; // optional yearly care, never part of the one-time amount
  firstYear: number; // one-time amount plus the first year of care, when chosen
  bundleSaving: number; // positive number of dollars saved
}

function clampCount(value: number, max: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(max, Math.max(0, Math.trunc(value)));
}

/** Both language counts, kept inside 0..5 each and 5 together. The first argument wins when the sum is too high. */
export function clampLangs(common: number, rtl: number): { langCommon: number; langRtl: number } {
  const c = clampCount(common, MAX_EXTRA_LANGS);
  const r = clampCount(rtl, MAX_EXTRA_LANGS - c);
  return { langCommon: c, langRtl: r };
}

export function computeCart(cart: CartState): CartTotals {
  const { langCommon, langRtl } = clampLangs(cart.langCommon, cart.langRtl);
  const lines: CartLine[] = [{ key: "base", amount: PRICES.base, qty: 1 }];
  if (cart.pages) lines.push({ key: "pages", amount: PRICES.pages, qty: 1 });
  if (langCommon > 0) lines.push({ key: "langCommon", amount: PRICES.langCommon * langCommon, qty: langCommon });
  if (langRtl > 0) lines.push({ key: "langRtl", amount: PRICES.langRtl * langRtl, qty: langRtl });
  if (cart.brochure) lines.push({ key: "brochure", amount: PRICES.brochure, qty: 1 });
  if (cart.video) lines.push({ key: "video", amount: PRICES.video, qty: 1 });
  const bundleSaving = cart.brochure && cart.video ? PRICES.bundle : 0;
  if (bundleSaving) lines.push({ key: "bundle", amount: -bundleSaving, qty: 1 });
  if (cart.email === "forward") lines.push({ key: "email", amount: PRICES.emailForward, qty: 1 });
  if (cart.email === "full") lines.push({ key: "email", amount: PRICES.emailFull, qty: 1 });
  const oneTime = lines.reduce((sum, line) => sum + line.amount, 0);
  const yearly = cart.care ? PRICES.care : 0;
  return { lines, oneTime, yearly, firstYear: oneTime + yearly, bundleSaving };
}

/** True when the visitor chose anything beyond the starting price (an add-on, a mailbox, a web address, care, a notice). */
export function cartHasChoices(cart: CartState): boolean {
  const { langCommon, langRtl } = clampLangs(cart.langCommon, cart.langRtl);
  return (
    cart.pages || langCommon > 0 || langRtl > 0 || cart.brochure || cart.video ||
    cart.email !== "none" || cart.domain.mode !== "later" || cart.care || cart.aiNotify
  );
}

/** `$1,230`. Latin digits and comma grouping, the same on the server and in every browser. */
export function formatUsd(amount: number): string {
  const abs = Math.abs(Math.round(amount)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${amount < 0 ? "–" : ""}$${abs}`;
}

/** `$8.57`: a registry price with cents, for the address suggestions. */
export function formatPrice(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

// ---- Web address -----------------------------------------------------------

// Extensions the live lookup knows how to price. Anything else (.co.th, .cn, ...) is checked by hand.
export const SUPPORTED_TLDS = ["com", "net", "org", "co", "io", "ai"] as const;
export const MIN_YEARS: Record<string, number> = { ai: 2 };

/**
 * A tidy address from what the visitor typed: lower case, no `https://`, `www.`, path or port.
 * Returns "" when it is not a plausible address (it needs a dot and letters or digits only).
 */
export function normalizeDomain(input: string): string {
  let value = input.trim().toLowerCase();
  value = value.replace(/^[a-z][a-z0-9+.-]*:\/\//, "").replace(/^www\./, "");
  value = value.split(/[/?#]/)[0].replace(/:\d+$/, "");
  if (value.length < 4 || value.length > 253) return "";
  if (!/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/.test(value)) return "";
  return value;
}

export function domainSuffix(domain: string): string {
  const parts = domain.split(".");
  return parts.length > 1 ? parts.slice(1).join(".") : "";
}

/** True when the live lookup can price this extension; otherwise a person checks it. */
export function isSupportedDomain(domain: string): boolean {
  return (SUPPORTED_TLDS as readonly string[]).includes(domainSuffix(domain));
}

/** Years that must be paid up front for this extension (`.ai` is registered for at least two). */
export function minYearsFor(domain: string): number {
  return MIN_YEARS[domainSuffix(domain)] ?? 1;
}

/** A search word from a brand or company name: Latin letters and digits only, "" when there are none (e.g. a Chinese name). */
export function brandKeyword(input: string): string {
  const ascii = input
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\b(co|ltd|limited|inc|corp|llc|company|group|gmbh|sdn|bhd|pte)\b\.?/g, " ")
    .replace(/[^a-z0-9 ]+/g, " ")
    .trim()
    .replace(/\s+/g, "");
  return ascii.length >= 2 ? ascii.slice(0, 40) : "";
}

export interface DomainSuggestion {
  name: string;
  registrable: boolean;
  tier: string; // "standard", or anything else (premium names are priced by hand)
  currency: string;
  firstYear: number | null; // price for the first period as the registry reports it, per year
  renewal: number | null;
  minYears: number;
  reason: string;
}

/** The address the enquiry names: a tapped suggestion, else what was typed, else nothing. */
export function chosenDomain(domain: DomainChoice): string {
  if (domain.mode === "later") return "";
  if (domain.mode === "new" && domain.picked) return normalizeDomain(domain.picked);
  return normalizeDomain(domain.typed);
}

// ---- Enquiry text -----------------------------------------------------------

// The studio inbox reads the mail, so every label here is English whatever the page language is.
export const CART_LINE_EN: Record<CartLineKey, string> = {
  base: "Base website (local language + English + free Chinese at launch, 2-3 languages, up to 5 pages)",
  pages: "More pages and product catalogue (up to 12 pages)",
  langCommon: "Extra common languages (beyond those included)",
  langRtl: "Extra Arabic / right-to-left languages (beyond those included)",
  brochure: "Company brochure PDF (8-12 pages)",
  video: "60-second promo video MP4",
  bundle: "Bundle savings (brochure + video)",
  email: "Work email setup",
};

export const EMAIL_EN: Record<EmailChoice, string> = {
  none: "Not needed",
  forward: "Receive at my existing inbox (setup help)",
  full: "Full send and receive mailbox (setup help; mailbox fees paid to the provider)",
};

function usdEn(amount: number): string {
  return `USD ${formatUsd(Math.abs(amount)).replace("$", "")}`;
}

export interface CartMailContext {
  templateEn: string; // English template name
  styleEn: string; // English style tag, "" when none
}

/** The lines the enquiry mail carries for the configurator choices (English, one fact per line). */
export function cartMailLines(cart: CartState, ctx: CartMailContext): string[] {
  const totals = computeCart(cart);
  const lines: string[] = ["Estimate (USD, to be confirmed in writing):"];
  for (const line of totals.lines) {
    const label = line.key === "email" ? `Work email: ${EMAIL_EN[cart.email]}` : CART_LINE_EN[line.key];
    const qty = line.qty > 1 ? ` x${line.qty}` : "";
    lines.push(`- ${label}${qty}: ${line.amount < 0 ? "-" : ""}${usdEn(line.amount)}`);
  }
  lines.push(`One-time estimate: ${usdEn(totals.oneTime)}`);
  if (cart.care) lines.push(`Optional yearly care: ${usdEn(totals.yearly)} / year (one-time + first year: ${usdEn(totals.firstYear)})`);
  else lines.push("Optional yearly care: not selected");
  if (cart.brochure || cart.video) {
    lines.push(`Style for brochure / video: same as the chosen website (${ctx.templateEn})${ctx.styleEn ? `, ${ctx.styleEn}` : ""}`);
  }

  const address = chosenDomain(cart.domain);
  if (cart.domain.mode === "own") lines.push(`Web address: I already have one${address ? ` (${address})` : ""} - connect it for free`);
  else if (cart.domain.mode === "new") {
    if (address) {
      const ai = minYearsFor(address) > 1 ? ` (${minYearsFor(address)} years minimum for this extension)` : "";
      const how = cart.domain.picked ? "selected" : "preferred, please check it and quote the exact yearly fee";
      lines.push(`Web address: new address ${address} - ${how}${ai}${isSupportedDomain(address) ? "" : " (extension checked by hand)"}`);
    } else lines.push("Web address: new address wanted - please suggest and check options");
    lines.push("Address fees are paid at cost and are not in the estimate.");
  } else lines.push("Web address: not decided yet");
  lines.push(`AI smart support: ${cart.aiNotify ? "notify me first when it opens" : "no notification needed"}`);
  return lines;
}

/** English names of the 13 page languages, so the mail says which local language the visitor used. */
export const PAGE_LANGUAGE_EN: Record<string, string> = {
  en: "English", es: "Spanish", zh: "Chinese", ar: "Arabic", fa: "Persian", ru: "Russian", th: "Thai",
  pt: "Portuguese", fr: "French", tr: "Turkish", ur: "Urdu", id: "Indonesian", vi: "Vietnamese",
};

export interface CartEnquiry {
  email: string;
  industryEn: string;
  company: string;
  // How else to reach the visitor (email or WhatsApp), optional.
  contact?: string;
  cart?: CartState | null;
  styleEn?: string;
  // Page language code the visitor used; named in the mail as their local language.
  locale?: string;
}

/**
 * The enquiry mail. The studio inbox reads it, so subject and body are English whatever the page
 * language is. The template and company are always named; the configurator choices and the
 * estimate are added when the visitor made any (`cart`).
 */
export function enquiryMailto({ email, industryEn, company, contact, cart, styleEn, locale }: CartEnquiry): string {
  const name = company.trim();
  const totals = cart ? computeCart(cart) : null;
  const subject = ["Studio preview request", industryEn, name, totals ? `Estimate ${usdEn(totals.oneTime)}` : ""].filter(Boolean).join(" - ");
  const lines = [`Template: ${industryEn}`];
  if (name) lines.push(`Company: ${name}`);
  const reach = (contact ?? "").replace(/\s+/g, " ").trim().slice(0, 80);
  if (reach) lines.push(`Contact: ${reach}`);
  const pageLanguage = locale ? PAGE_LANGUAGE_EN[locale] : "";
  // English and Chinese are included for everyone, so a page read in either says nothing about
  // the visitor's local language.
  if (pageLanguage && (locale === "en" || locale === "zh")) lines.push(`Page language used: ${pageLanguage} (local language to be confirmed)`);
  else if (pageLanguage) lines.push(`Page language used (local language): ${pageLanguage}`);
  if (cart) lines.push(...cartMailLines(cart, { templateEn: industryEn, styleEn: styleEn ?? "" }));
  const body = lines.join("\r\n");
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
