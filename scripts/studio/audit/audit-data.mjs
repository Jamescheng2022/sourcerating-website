import { pathToFileURL } from "node:url";
const W = process.argv[2];
const imp = (p) => import(pathToFileURL(`${W}/${p}`).href);
const { getExt } = await imp("src/lib/studio/ext-i18n.ts");
const { MARKETS, DEFAULT_MARKET, formatMoney, marketName } = await imp("src/lib/studio/markets.ts");
const { LOCALE_CODES, getDict } = await imp("src/lib/studio/i18n.ts");
const { getDemoContent } = await imp("src/lib/studio/demo-i18n.ts");
const { STUDIO_TEMPLATES } = await imp("src/lib/studio/core.ts");
const out = { findings: [], tables: {} };
const F = (sev, area, msg) => out.findings.push({ sev, area, msg });

// ---- markets
const usd = MARKETS.find((m) => m.code === "US");
const rows = [];
for (const m of MARKETS) {
  const r = { code: m.code, cur: m.currency, launch: m.prices.launch, export: m.prices.export, global: m.prices.global, maint: m.maintenance,
    xl: +(m.prices.export / m.prices.launch).toFixed(3), gl: +(m.prices.global / m.prices.launch).toFixed(3), ml: +(m.maintenance / m.prices.launch).toFixed(3),
    impl: +(m.prices.launch / usd.prices.launch).toFixed(2), implG: +(m.prices.global / usd.prices.global).toFixed(2), implM: +(m.maintenance / usd.maintenance).toFixed(2),
    locLo: m.local[0], locHi: m.local[1], locLoVsLaunch: +(m.local[0] / m.prices.launch).toFixed(2), locHiVsGlobal: +(m.local[1] / m.prices.global).toFixed(2) };
  rows.push(r);
  if (!(m.prices.launch < m.prices.export && m.prices.export < m.prices.global)) F("high", "pricing", `${m.code}: package prices not strictly increasing`);
  if (m.local[0] >= m.local[1]) F("high", "pricing", `${m.code}: local range inverted`);
  if (m.prices.launch >= m.local[0]) F("med", "pricing", `${m.code}: launch price >= low end of local agency range`);
  if (!Number.isInteger(m.prices.launch)) F("med", "pricing", `${m.code}: non-integer price`);
}
out.tables.markets = rows;
// ratio outliers vs US
const R = { xl: usd.prices.export / usd.prices.launch, gl: usd.prices.global / usd.prices.launch, ml: usd.maintenance / usd.prices.launch };
for (const r of rows) for (const k of ["xl", "gl", "ml"]) {
  const dev = Math.abs(r[k] / R[k] - 1);
  if (dev > 0.06) F("med", "pricing", `${r.code}/${r.cur}: ${k} ratio ${r[k]} deviates ${(dev * 100).toFixed(1)}% from USD (${R[k].toFixed(3)})`);
}
// implied FX consistency across the 4 numbers within a market
for (const r of rows) {
  const spread = Math.max(r.impl, r.implG, r.implM) / Math.min(r.impl, r.implG, r.implM);
  if (spread > 1.08) F("med", "pricing", `${r.code}/${r.cur}: implied rate spread across packages ${spread.toFixed(2)}x (launch ${r.impl}, global ${r.implG}, maint ${r.implM})`);
}
// default markets
for (const c of LOCALE_CODES) {
  if (!MARKETS.find((m) => m.code === DEFAULT_MARKET[c])) F("high", "pricing", `${c}: default market ${DEFAULT_MARKET[c]} missing`);
}
if (new Set(MARKETS.map((m) => m.code)).size !== MARKETS.length) F("high", "pricing", "duplicate market code");
// formatMoney
const fm = [[699, "USD"], [14900000, "VND"], [0, "USD"], [1234.5, "EUR"]].map(([a, c]) => formatMoney(a, c));
out.tables.formatMoney = fm;
// marketName in all locales (node ICU)
const names = {};
for (const c of LOCALE_CODES) { names[c] = MARKETS.map((m) => marketName(m.code, c)); names[c].forEach((n, i) => { if (n === MARKETS[i].code) F("low", "i18n", `${c}: market ${MARKETS[i].code} has no localized name (falls back to code)`); }); }
out.tables.marketNamesSample = { ar: names.ar, vi: names.vi };

// ---- ext dictionary
const en = getExt("en");
const keys = Object.keys(en);
const digits = (s) => (s.match(/[0-9٠-٩۰-۹]+/g) || []).map((d) => d.replace(/[٠-٩]/g, (x) => x.charCodeAt(0) - 1632).replace(/[۰-۹]/g, (x) => x.charCodeAt(0) - 1776));
for (const c of LOCALE_CODES) {
  const d = getExt(c);
  const dk = Object.keys(d);
  if (dk.length !== keys.length || keys.some((k) => !(k in d))) F("high", "i18n", `${c}: ext key mismatch`);
  for (const k of keys) {
    const v = d[k];
    if (typeof v !== "string" || !v.trim()) { F("high", "i18n", `${c}.${k} empty`); continue; }
    if (c !== "en" && v === en[k] && !["pxEmail"].includes(k) && v.length > 4) F("low", "i18n", `${c}.${k} identical to English: "${v}"`);
    if (/\s{2,}|^\s|\s$/.test(v)) F("low", "i18n", `${c}.${k} odd whitespace`);
  }
  // numeric facts in package descriptions & SOW must equal English
  for (const k of ["pk1d", "pk2d", "pk3d", "i8", "pkMd"]) {
    const a = digits(en[k]).join(","), b = digits(d[k]).join(",");
    if (a !== b) F("high", "sow", `${c}.${k} numbers differ from en: en[${a}] ${c}[${b}] -> "${d[k]}"`);
  }
  // wDays/wWeeks present
  // placeholder / HTML injection
  for (const k of keys) if (/[<>{}]/.test(d[k])) F("med", "i18n", `${c}.${k} contains markup/brace chars: ${d[k]}`);
}
// SOW facts the English copy promises
out.tables.sowEn = { pk1d: en.pk1d, pk2d: en.pk2d, pk3d: en.pk3d, i8: en.i8 };
// count of languages/pages per package consistent with other copy (landing/dict)? search dict for numbers
const dictEn = getDict("en");
const hits = Object.entries(dictEn).filter(([k, v]) => /(\d+)\s*(pages|languages|rounds|days|hours)|from \$|\$\d|USD|699|199/i.test(v));
out.tables.dictPriceMentions = hits.map(([k, v]) => `${k}: ${v}`);
for (const c of LOCALE_CODES) {
  const d = getDict(c);
  for (const [k] of hits) { const a = digits(dictEn[k]).join(","), b = digits(d[k]).join(","); if (a !== b) F("med", "sow", `dict ${c}.${k} numerals differ from en (en[${a}] ${c}[${b}])`); }
}
// ---- demo content
for (const c of LOCALE_CODES) for (const t of STUDIO_TEMPLATES) {
  const x = getDemoContent(c, t.slug);
  if (x.products.length !== 3) F("high", "demo", `${c}/${t.slug} products ${x.products.length}`);
  if (/^(Container|Cargo)/i.test(x.products[0]) && c !== "en" && t.slug === "trading") F("low", "demo", `${c}/trading product[0] english? ${x.products[0]}`);
}
// trading cargo array length vs CARGO_LIMITS (3)
// ---- email
out.tables.emails = [...new Set(Object.values(en).join(" ").match(/[\w.+-]+@[\w.-]+/g) || [])];
console.log(JSON.stringify(out, null, 1));
