import type { LocaleCode } from "./i18n";

// Per-market Studio pricing for the public preview.
//
// Base reference is the owner's USD price (website from 699, maintenance 199 a
// year). Other markets are rounded local prices, not live FX conversions, so a
// visitor sees a stable figure. The "local agency" range is an indicative
// market reference for comparison only. Every figure is shown with the note
// that the binding price is the written quote.

export type PackageKey = "launch" | "export" | "global";

export interface Market {
  code: string; // ISO 3166 region (or "EU" / "CIS" pseudo-regions)
  currency: string; // ISO 4217
  prices: Record<PackageKey, number>;
  maintenance: number;
  local: [number, number]; // typical local agency quote for a comparable B2B site
}

export const MARKETS: Market[] = [
  { code: "US", currency: "USD", prices: { launch: 699, export: 1490, global: 2890 }, maintenance: 199, local: [3000, 15000] },
  { code: "EU", currency: "EUR", prices: { launch: 649, export: 1390, global: 2690 }, maintenance: 189, local: [2500, 12000] },
  { code: "GB", currency: "GBP", prices: { launch: 559, export: 1190, global: 2290 }, maintenance: 159, local: [2000, 10000] },
  { code: "AE", currency: "AED", prices: { launch: 2590, export: 5490, global: 10600 }, maintenance: 730, local: [8000, 35000] },
  { code: "SA", currency: "SAR", prices: { launch: 2650, export: 5600, global: 10800 }, maintenance: 750, local: [8000, 35000] },
  { code: "CN", currency: "CNY", prices: { launch: 4980, export: 9800, global: 19800 }, maintenance: 1380, local: [8000, 50000] },
  { code: "TH", currency: "THB", prices: { launch: 19900, export: 44900, global: 89000 }, maintenance: 5900, local: [30000, 200000] },
  { code: "VN", currency: "VND", prices: { launch: 14900000, export: 32900000, global: 63900000 }, maintenance: 4500000, local: [20000000, 120000000] },
  { code: "ID", currency: "IDR", prices: { launch: 9900000, export: 21900000, global: 42900000 }, maintenance: 2900000, local: [10000000, 80000000] },
  { code: "BR", currency: "BRL", prices: { launch: 2990, export: 6490, global: 12490 }, maintenance: 890, local: [4000, 25000] },
  { code: "MX", currency: "MXN", prices: { launch: 11900, export: 25900, global: 49900 }, maintenance: 3490, local: [15000, 90000] },
  { code: "PK", currency: "PKR", prices: { launch: 149000, export: 329000, global: 639000 }, maintenance: 45000, local: [100000, 600000] },
  { code: "TR", currency: "USD", prices: { launch: 699, export: 1490, global: 2890 }, maintenance: 199, local: [1500, 8000] },
  { code: "CIS", currency: "USD", prices: { launch: 699, export: 1490, global: 2890 }, maintenance: 199, local: [1500, 9000] },
];

export const DEFAULT_MARKET: Record<LocaleCode, string> = {
  en: "US", es: "MX", zh: "CN", ar: "AE", fa: "AE", ru: "CIS", th: "TH",
  pt: "BR", fr: "EU", tr: "TR", ur: "PK", id: "ID", vi: "VN",
};

export const PACKAGE_KEYS: PackageKey[] = ["launch", "export", "global"];

export function getMarket(code: string): Market {
  return MARKETS.find((m) => m.code === code) ?? MARKETS[0];
}

// Deterministic formatting (same output on the server and in every browser):
// Latin digits, comma grouping, ISO currency code first. Rendered inside an
// LTR isolate so RTL pages never reorder the digits or the code.
export function formatMoney(amount: number, currency: string): string {
  return `${currency} ${Math.round(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
}

// Region names for pseudo-regions that Intl.DisplayNames does not know.
const PSEUDO: Record<string, Partial<Record<LocaleCode, string>> & { en: string }> = {
  EU: { en: "European Union", es: "Unión Europea", zh: "欧盟", ar: "الاتحاد الأوروبي", fa: "اتحادیه اروپا", ru: "Евросоюз", th: "สหภาพยุโรป", pt: "União Europeia", fr: "Union européenne", tr: "Avrupa Birliği", ur: "یورپی یونین", id: "Uni Eropa", vi: "Liên minh châu Âu" },
  CIS: { en: "Central Asia & CIS", es: "Asia Central y CEI", zh: "中亚及独联体", ar: "آسيا الوسطى ورابطة الدول المستقلة", fa: "آسیای مرکزی و کشورهای مستقل مشترک‌المنافع", ru: "Центральная Азия и СНГ", th: "เอเชียกลางและ CIS", pt: "Ásia Central e CEI", fr: "Asie centrale et CEI", tr: "Orta Asya ve BDT", ur: "وسطی ایشیا اور سی آئی ایس", id: "Asia Tengah & CIS", vi: "Trung Á và SNG" },
};

export function marketName(code: string, locale: LocaleCode): string {
  const pseudo = PSEUDO[code];
  if (pseudo) return pseudo[locale] ?? pseudo.en;
  try {
    const name = new Intl.DisplayNames([locale], { type: "region" }).of(code);
    if (name) return name;
  } catch { /* fall through */ }
  return code;
}

export const STUDIO_EMAIL = "contact@sourcerating.com";
