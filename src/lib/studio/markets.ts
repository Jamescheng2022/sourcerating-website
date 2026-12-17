import type { LocaleCode } from "./i18n";

// Per-market Studio pricing for the public preview.
//
// Base reference is the owner's USD price (website from 699, maintenance 199 a
// year). Other markets are rounded local prices, not live FX conversions, so a
// visitor sees a stable figure. The "local agency" range is one indicative
// reference band (USD 3,000 - 15,000 for a comparable B2B site) converted at the
// same reference rate as that market's package prices (launch price / USD 699),
// so a comparison never mixes two different exchange rates. It is not a market
// survey. Every figure is shown with the note that the binding price is the
// written quote.
//
// The currency follows the MARKET (country) the visitor targets, never the page
// language: Arabic, Spanish, Portuguese, French and Persian pages serve many
// countries. See resolveMarket() for how the market is chosen.

export type PackageKey = "launch" | "export" | "global";

export interface Market {
  code: string; // ISO 3166 region (or "EU" / "CIS" pseudo-regions)
  currency: string; // ISO 4217
  prices: Record<PackageKey, number>;
  maintenance: number;
  local: [number, number]; // indicative local agency range, same reference rate as the prices
}

const USD_BASE_LAUNCH = 699;
export const LOCAL_AGENCY_USD_BAND: [number, number] = [3000, 15000];

// Two significant figures, so a converted band reads as a rounded reference.
function round2sig(value: number): number {
  const magnitude = 10 ** Math.max(0, Math.floor(Math.log10(value)) - 1);
  return Math.round(value / magnitude) * magnitude;
}

export function localAgencyRange(launchPrice: number): [number, number] {
  const rate = launchPrice / USD_BASE_LAUNCH;
  return [round2sig(LOCAL_AGENCY_USD_BAND[0] * rate), round2sig(LOCAL_AGENCY_USD_BAND[1] * rate)];
}

type MarketInput = Omit<Market, "local">;
const MARKET_INPUT: MarketInput[] = [
  { code: "US", currency: "USD", prices: { launch: 699, export: 1490, global: 2890 }, maintenance: 199 },
  { code: "EU", currency: "EUR", prices: { launch: 649, export: 1390, global: 2690 }, maintenance: 189 },
  { code: "GB", currency: "GBP", prices: { launch: 559, export: 1190, global: 2290 }, maintenance: 159 },
  { code: "AE", currency: "AED", prices: { launch: 2590, export: 5490, global: 10600 }, maintenance: 730 },
  { code: "SA", currency: "SAR", prices: { launch: 2650, export: 5600, global: 10800 }, maintenance: 750 },
  { code: "CN", currency: "CNY", prices: { launch: 4980, export: 9800, global: 19800 }, maintenance: 1380 },
  { code: "TH", currency: "THB", prices: { launch: 19900, export: 44900, global: 89000 }, maintenance: 5900 },
  { code: "VN", currency: "VND", prices: { launch: 14900000, export: 32900000, global: 63900000 }, maintenance: 4500000 },
  { code: "ID", currency: "IDR", prices: { launch: 9900000, export: 21900000, global: 42900000 }, maintenance: 2900000 },
  { code: "BR", currency: "BRL", prices: { launch: 2990, export: 6490, global: 12490 }, maintenance: 890 },
  { code: "MX", currency: "MXN", prices: { launch: 11900, export: 25900, global: 49900 }, maintenance: 3490 },
  { code: "PK", currency: "PKR", prices: { launch: 149000, export: 329000, global: 639000 }, maintenance: 45000 },
  { code: "TR", currency: "USD", prices: { launch: 699, export: 1490, global: 2890 }, maintenance: 199 },
  { code: "CIS", currency: "USD", prices: { launch: 699, export: 1490, global: 2890 }, maintenance: 199 },
];

export const MARKETS: Market[] = MARKET_INPUT.map((m) => ({ ...m, local: localAgencyRange(m.prices.launch) }));

// Used only for the prerendered HTML and as the last fallback. Languages spoken
// across many countries (Arabic, Spanish, Portuguese, French, Persian) default
// to the neutral USD reference instead of being tied to one country.
export const DEFAULT_MARKET: Record<LocaleCode, string> = {
  en: "US", es: "US", zh: "CN", ar: "US", fa: "US", ru: "CIS", th: "TH",
  pt: "US", fr: "US", tr: "TR", ur: "PK", id: "ID", vi: "VN",
};

export const PACKAGE_KEYS: PackageKey[] = ["launch", "export", "global"];

export function getMarket(code: string): Market {
  return MARKETS.find((m) => m.code === code) ?? MARKETS[0];
}

export function isMarketCode(code: string | null | undefined): code is string {
  return !!code && MARKETS.some((m) => m.code === code);
}

export const MARKET_STORAGE_KEY = "sr-studio-market";

const EU_REGIONS = "AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE".split(" ");
const CIS_REGIONS = "RU BY KZ UZ KG TJ TM AM AZ MD".split(" ");

// ISO 3166 region -> Studio market. Regions without a dedicated market return
// null so the next signal (or the neutral USD default) is used instead of
// guessing a neighbouring country's currency.
export function marketForRegion(region: string | null | undefined): string | null {
  const r = (region ?? "").toUpperCase();
  if (!r) return null;
  if (EU_REGIONS.includes(r)) return "EU";
  if (CIS_REGIONS.includes(r)) return "CIS";
  return isMarketCode(r) && r !== "EU" && r !== "CIS" ? r : null;
}

const TZ_REGION: Record<string, string> = {
  "Asia/Dubai": "AE", "Asia/Riyadh": "SA", "Asia/Shanghai": "CN", "Asia/Urumqi": "CN", "Asia/Chongqing": "CN", "Asia/Harbin": "CN",
  "Asia/Bangkok": "TH", "Asia/Ho_Chi_Minh": "VN", "Asia/Saigon": "VN",
  "Asia/Jakarta": "ID", "Asia/Pontianak": "ID", "Asia/Makassar": "ID", "Asia/Jayapura": "ID",
  "Asia/Karachi": "PK", "Europe/Istanbul": "TR", "Europe/London": "GB",
  "America/Sao_Paulo": "BR", "America/Bahia": "BR", "America/Fortaleza": "BR", "America/Recife": "BR", "America/Manaus": "BR", "America/Belem": "BR", "America/Cuiaba": "BR", "America/Campo_Grande": "BR",
  "America/Mexico_City": "MX", "America/Monterrey": "MX", "America/Merida": "MX", "America/Cancun": "MX", "America/Tijuana": "MX", "America/Chihuahua": "MX", "America/Hermosillo": "MX", "America/Mazatlan": "MX",
  "America/New_York": "US", "America/Chicago": "US", "America/Denver": "US", "America/Los_Angeles": "US", "America/Phoenix": "US", "America/Anchorage": "US", "Pacific/Honolulu": "US",
  "Europe/Berlin": "DE", "Europe/Paris": "FR", "Europe/Madrid": "ES", "Europe/Rome": "IT", "Europe/Amsterdam": "NL", "Europe/Brussels": "BE", "Europe/Vienna": "AT", "Europe/Lisbon": "PT", "Europe/Dublin": "IE", "Europe/Athens": "GR", "Europe/Helsinki": "FI", "Europe/Warsaw": "PL", "Europe/Prague": "CZ", "Europe/Budapest": "HU", "Europe/Bucharest": "RO", "Europe/Sofia": "BG", "Europe/Copenhagen": "DK", "Europe/Stockholm": "SE", "Europe/Zagreb": "HR",
  "Europe/Moscow": "RU", "Europe/Minsk": "BY", "Europe/Chisinau": "MD", "Asia/Yekaterinburg": "RU", "Asia/Novosibirsk": "RU", "Asia/Krasnoyarsk": "RU", "Asia/Irkutsk": "RU", "Asia/Vladivostok": "RU",
  "Asia/Almaty": "KZ", "Asia/Tashkent": "UZ", "Asia/Bishkek": "KG", "Asia/Dushanbe": "TJ", "Asia/Ashgabat": "TM", "Asia/Yerevan": "AM", "Asia/Baku": "AZ",
};

export interface MarketSignals {
  param?: string | null; // ?market=XX on the page URL (campaign or shared link)
  stored?: string | null; // the visitor's own choice in this session
  timeZone?: string | null; // Intl time zone of the device: a location hint, not an IP lookup
  languages?: readonly string[]; // navigator.languages, e.g. "ar-SA"
}

// Which market to price in. Order, strongest first: the visitor's manual choice
// (a link's ?market= pre-selects it), the device's time-zone region, the region
// of the browser language (ar-SA, pt-BR, en-GB), then the page language's
// default. No network call and no IP lookup is made, so no visitor data leaves
// the page. Unknown or unsupported values are ignored.
export function resolveMarket(locale: LocaleCode, signals: MarketSignals = {}): { code: string; source: "param" | "stored" | "timezone" | "language" | "default" } {
  const param = signals.param?.toUpperCase();
  if (isMarketCode(param)) return { code: param, source: "param" };
  const stored = signals.stored?.toUpperCase();
  if (isMarketCode(stored)) return { code: stored, source: "stored" };
  const byZone = marketForRegion(signals.timeZone ? TZ_REGION[signals.timeZone] : null);
  if (byZone) return { code: byZone, source: "timezone" };
  for (const tag of signals.languages ?? []) {
    const region = tag.split("-")[1];
    const byLang = marketForRegion(region && region.length === 2 ? region : null);
    if (byLang) return { code: byLang, source: "language" };
  }
  return { code: DEFAULT_MARKET[locale], source: "default" };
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
