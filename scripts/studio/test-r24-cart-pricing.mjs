// Regression tests for round 24: the v2 pricing view is one price configurator in US
// dollars (one starting price, live add-ons, work email, web address, optional yearly care),
// the enquiry mail carries every choice, the web address lookup is read-only and degrades
// quietly when it is not set up, and the page copy stays plain in all 13 languages.
// Source-level checks plus the pure helpers and the Pages Functions run against a fake
// fetch; no browser (the live check is in the release run).
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { LOCALE_CODES, localeDir } from "../../src/lib/studio/i18n.ts";
import { CART_LOCALES, getCart } from "../../src/lib/studio/cart-i18n.ts";
import {
  EMPTY_CART,
  MAX_EXTRA_LANGS,
  PRICES,
  brandKeyword,
  chosenDomain,
  clampLangs,
  computeCart,
  enquiryMailto,
  formatPrice,
  formatUsd,
  isSupportedDomain,
  minYearsFor,
  normalizeDomain,
} from "../../src/lib/studio/cart.ts";
import * as v2 from "../../src/lib/studio/v2.ts";
import { onRequestGet as searchGet } from "../../functions/api/domains/search.ts";
import { onRequestGet as checkGet } from "../../functions/api/domains/check.ts";

const root = new URL("../../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8").replace(/\r\n/g, "\n");
const V2 = "src/components/studio/v2/";
const pricing = read(V2 + "V2Pricing.tsx");
const enquiry = read(V2 + "V2Enquiry.tsx");
const domain = read(V2 + "V2Domain.tsx");
const cartUi = read(V2 + "V2Cart.tsx");
const exp = read(V2 + "V2Experience.tsx");
const assemble = read(V2 + "StudioV2.tsx");
const types = read(V2 + "types.ts");
const css = read("src/app/studio/v2.css");
const switcher = read("src/components/studio/LocaleSwitcher.tsx");

const stripComments = (src) => src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`\\])\/\/.*$/gm, "$1");
const cart = (patch = {}) => ({ ...EMPTY_CART, domain: { ...EMPTY_CART.domain }, ...patch });
const total = (patch) => computeCart(cart(patch)).oneTime;

// ---- Cart math ---------------------------------------------------------------

test("R24-1: the starting price is $890 and the add-ons add up exactly", () => {
  assert.equal(PRICES.base, 890);
  assert.equal(total({}), 890);
  assert.equal(total({ pages: true }), 1140, "+ catalogue (up to 12 pages) $250");
  assert.equal(total({ brochure: true }), 1080);
  assert.equal(total({ video: true }), 1140);
  assert.equal(total({ brochure: true, video: true }), 1230, "890 + 190 + 250 - 100 bundle");
  assert.equal(total({ brochure: true, video: true, langCommon: 1 }), 1350, "+ one common language $120");
  assert.equal(total({ langRtl: 1 }), 890 + 150, "an Arabic / right-to-left language is $150");
  assert.equal(total({ langCommon: 2, langRtl: 1 }), 890 + 240 + 150);
  assert.equal(total({ email: "forward" }), 939, "forward-only email setup $49");
  assert.equal(total({ email: "full" }), 989, "full send and receive setup $99");
  assert.equal(total({ pages: true, brochure: true, video: true, langCommon: 1, langRtl: 1, email: "full" }), 890 + 250 + 190 + 250 - 100 + 120 + 150 + 99);
});

test("R24-2: the bundle saving appears only with brochure and video together, as -$100", () => {
  assert.equal(computeCart(cart({ brochure: true })).bundleSaving, 0);
  assert.equal(computeCart(cart({ video: true })).bundleSaving, 0);
  const both = computeCart(cart({ brochure: true, video: true }));
  assert.equal(both.bundleSaving, 100);
  const line = both.lines.find((l) => l.key === "bundle");
  assert.equal(line.amount, -100);
  assert.equal(formatUsd(line.amount), "–$100");
  assert.equal(formatUsd(1230), "$1,230");
  assert.equal(formatUsd(890), "$890");
  assert.equal(formatPrice(8.5), "$8.50");
  assert.match(pricing, /data-bundle=""/);
  assert.match(css, /\.v2-bundle\{[^}]*rgba\(182,146,104/, "the package saving takes the oak detail colour");
});

test("R24-3: yearly care is shown beside the one-time total, never inside it; AI adds nothing", () => {
  const base = computeCart(cart({}));
  const care = computeCart(cart({ care: true }));
  assert.equal(PRICES.care, 390);
  assert.equal(care.oneTime, base.oneTime, "care does not change the one-time amount");
  assert.equal(care.yearly, 390);
  assert.equal(care.firstYear, 890 + 390, "a separate 'including first year' total");
  assert.equal(base.yearly, 0);
  const ai = computeCart(cart({ aiNotify: true }));
  assert.equal(ai.oneTime, 890);
  assert.equal(ai.yearly, 0);
  assert.equal(ai.firstYear, 890);
  assert.equal(computeCart(cart({ domain: { mode: "new", typed: "acme.com", picked: "acme.com" } })).oneTime, 890, "address fees are never in the estimate");
  assert.match(cartUi, /totals\.yearly > 0/);
  assert.match(cartUi, /dict\.firstYear/);
});

test("R24-4: language counts are kept in range and a bad value never makes a negative price", () => {
  assert.equal(MAX_EXTRA_LANGS, 5);
  assert.deepEqual(clampLangs(2, 1), { langCommon: 2, langRtl: 1 });
  assert.deepEqual(clampLangs(9, 0), { langCommon: 5, langRtl: 0 });
  assert.deepEqual(clampLangs(3, 4), { langCommon: 3, langRtl: 2 }, "the two kinds share the cap of five");
  assert.deepEqual(clampLangs(-2, 2), { langCommon: 0, langRtl: 2 });
  assert.deepEqual(clampLangs(Number.NaN, 1.9), { langCommon: 0, langRtl: 1 });
  assert.equal(total({ langCommon: 99 }), 890 + 5 * 120);
  assert.equal(total({ langCommon: -4 }), 890);
  assert.match(pricing, /langTotal < MAX_EXTRA_LANGS/, "the + buttons stop at the cap");
});

// ---- Web address -------------------------------------------------------------

test("R24-5: addresses are tidied and checked; .ai is two years; other extensions are checked by hand", () => {
  assert.equal(normalizeDomain(" HTTPS://www.Acme-Metals.com/about?x=1 "), "acme-metals.com");
  assert.equal(normalizeDomain("acme.co.th"), "acme.co.th");
  for (const bad of ["", "acme", "a b.com", "<script>.com", "-acme.com", "acme..com", "acme.c", "x".repeat(300) + ".com"]) assert.equal(normalizeDomain(bad), "", JSON.stringify(bad));
  assert.equal(isSupportedDomain("acme.com"), true);
  assert.equal(isSupportedDomain("acme.ai"), true);
  assert.equal(isSupportedDomain("acme.co.th"), false);
  assert.equal(isSupportedDomain("acme.cn"), false);
  assert.equal(minYearsFor("acme.ai"), 2);
  assert.equal(minYearsFor("acme.com"), 1);
  assert.equal(brandKeyword("Hongyuan Metals Co., Ltd."), "hongyuanmetals");
  assert.equal(brandKeyword("宏远金属"), "", "a Chinese name gives no search word; the visitor types an English one");
  assert.equal(brandKeyword("Café Dupont"), "cafedupont");
  assert.equal(chosenDomain({ mode: "later", typed: "acme.com", picked: "" }), "");
  assert.equal(chosenDomain({ mode: "own", typed: "www.acme.com", picked: "" }), "acme.com");
  assert.equal(chosenDomain({ mode: "new", typed: "other.com", picked: "acme.io" }), "acme.io", "a tapped suggestion wins over typed text");
});

test("R24-6: with no lookup configured the address step is a typed field with no error and no fake results", () => {
  const src = stripComments(domain);
  assert.match(src, /fetch\(`\/api\/domains\/search\?q=\$\{encodeURIComponent\(keyword\)\}`/);
  assert.match(src, /data\.configured !== true/, "an unconfigured answer is 'off'");
  assert.match(src, /\.catch\(\(\) => \{/, "a failed request degrades quietly");
  assert.match(src, /AbortController/);
  assert.match(src, /placeholder="yourcompany\.com"/);
  assert.doesNotMatch(src, /console\./, "nothing is logged");
  assert.doesNotMatch(src, /Math\.random|example\.com|sample-domain/, "no invented suggestions");
  // The lookup only runs while the pricing view is open and the visitor wants a new address.
  assert.match(src, /value\.mode === "new" && active && keyword\.length >= 2/);
  assert.match(exp, /<V2Pricing [^>]*open=\{pricingOpen\}/);
});

// ---- The enquiry mail ----------------------------------------------------------

test("R24-7: the mail carries template, company and every choice, in English, with the estimate", () => {
  const picked = cart({ pages: true, langCommon: 1, brochure: true, video: true, email: "full", care: true, aiNotify: true, styleTag: "light", domain: { mode: "new", typed: "acme-metals.com", picked: "" } });
  const href = enquiryMailto({ email: "studio@example.test", industryEn: "Trading", company: " Acme Metals ", cart: picked, styleEn: "Light" });
  assert.ok(href.startsWith("mailto:studio@example.test?subject="));
  const url = new URL(href.replace("mailto:", "mailto://"));
  const expected = 890 + 250 + 120 + 190 + 250 - 100 + 99;
  assert.equal(url.searchParams.get("subject"), `Studio preview request - Trading - Acme Metals - Estimate USD ${formatUsd(expected).slice(1)}`);
  const body = url.searchParams.get("body");
  for (const part of [
    "Template: Trading",
    "Company: Acme Metals",
    "Estimate (USD, to be confirmed in writing):",
    "- Base website (local language + English + free Chinese at launch, 2-3 languages, up to 5 pages): USD 890",
    "- More pages and product catalogue (up to 12 pages): USD 250",
    "- Extra common languages (beyond those included): USD 120",
    "- Company brochure PDF (8-12 pages): USD 190",
    "- 60-second promo video MP4: USD 250",
    "- Bundle savings (brochure + video): -USD 100",
    "Work email: Full send and receive mailbox",
    `One-time estimate: USD ${formatUsd(expected).slice(1)}`,
    "Optional yearly care: USD 390 / year",
    `one-time + first year: USD ${formatUsd(expected + 390).slice(1)}`,
    "Style for brochure / video: same as the chosen website (Trading), Light",
    "Web address: new address acme-metals.com - preferred, please check it and quote the exact yearly fee",
    "Address fees are paid at cost and are not in the estimate.",
    "AI smart support: notify me first when it opens",
  ]) assert.ok(body.includes(part), `the mail says: ${part}`);
  assert.ok(body.includes("\r\n"), "one fact per line");
  noJargon(body, "the mail has no jargon");

  // Defaults stay short and honest.
  const bare = new URL(enquiryMailto({ email: "a@b.test", industryEn: "Trading", company: "", cart: cart() }).replace("mailto:", "mailto://"));
  assert.equal(bare.searchParams.get("subject"), "Studio preview request - Trading - Estimate USD 890");
  assert.match(bare.searchParams.get("body"), /Optional yearly care: not selected/);
  assert.match(bare.searchParams.get("body"), /Web address: not decided yet/);
  assert.doesNotMatch(bare.searchParams.get("body"), /Style for brochure/);
  // Without a cart (older callers) only the template and company are named.
  assert.equal(new URL(enquiryMailto({ email: "a@b.test", industryEn: "Trading", company: "" }).replace("mailto:", "mailto://")).searchParams.get("body"), "Template: Trading");
  // A non-Latin company name survives the round trip; an own address is "connect for free".
  const own = new URL(enquiryMailto({ email: "a@b.test", industryEn: "Trading", company: "宏远金属", cart: cart({ domain: { mode: "own", typed: "https://www.hongyuan.cn/", picked: "" } }) }).replace("mailto:", "mailto://"));
  assert.match(own.searchParams.get("body"), /Company: 宏远金属/);
  assert.match(own.searchParams.get("body"), /Web address: I already have one \(hongyuan\.cn\) - connect it for free/);
  // A .ai address says it is registered for two years; an unsupported extension says it is checked by hand.
  const ai = new URL(enquiryMailto({ email: "a@b.test", industryEn: "Trading", company: "", cart: cart({ domain: { mode: "new", typed: "acme.ai", picked: "" } }) }).replace("mailto:", "mailto://"));
  assert.match(ai.searchParams.get("body"), /2 years minimum/);
  const hand = new URL(enquiryMailto({ email: "a@b.test", industryEn: "Trading", company: "", cart: cart({ domain: { mode: "new", typed: "acme.co.th", picked: "" } }) }).replace("mailto:", "mailto://"));
  assert.match(hand.searchParams.get("body"), /extension checked by hand/);
});

test("R24-8: one cart serves the pricing view and the enquiry; the quote button carries it into #enquire", () => {
  assert.equal((exp.match(/useState<CartState>/g) ?? []).length, 1, "one state for both views");
  assert.match(exp, /<V2Pricing [^>]*cart=\{cart\} onCart=\{setCart\}/);
  assert.match(exp, /<CartBar cart=\{cart\} dict=\{cartCopy\} onAsk=\{\(\) => openEnquiry\(card\.slug, true\)\} \/>/);
  assert.match(exp, /<footer className="v2-sh-foot v2-cart-foot">/, "the total and the button are the footer of the pricing sheet");
  assert.match(exp, /<V2Enquiry[\s\S]*?cart=\{cart\}[\s\S]*?onEditCart=\{\(\) => show\(\{ kind: "pricing" \}\)\}/);
  assert.match(enquiry, /enquiryMailto\(\{[\s\S]*?cart: quote \? cart : null,/, "only the written-quote request carries the estimate");
  assert.match(enquiry, /\{dict\.editSel\}/, "a button to change the choices");
  assert.match(cartUi, /\{dict\.ask\}/);
  assert.equal(getCart("en").ask, "Request quote");
  assert.equal(getCart("zh").ask, "索取书面报价");
  assert.match(cartUi, /aria-live="polite"/, "the total is announced when it changes");
});

// ---- Plain words, all 13 languages ----------------------------------------------

// Acronyms are matched as written (a key such as `langRtl` or a value "rtl" in code is not visible text);
// the plain words and phrases are matched in any case.
const JARGON = [/\b(DNS|SSL|TLS|SPF|DKIM|DMARC|ERP|CRM|CMS|SOW|API|RTL|SMTP)\b/, /\b(hosting|nameserver|Sermuna|open source|demo stage|v2 preview|Indicative|binding price)\b/i];
// The retired product codename is spelled in two pieces so this file does not trip the codename guard in R16-2.
const RETIRED = new RegExp("sr[\\s_-]*" + "chat", "i");
const noJargon = (text, label) => {
  assert.doesNotMatch(text, RETIRED, label);
  for (const re of JARGON) assert.doesNotMatch(text, re, label);
};

test("R24-9: the configurator copy exists in all 13 languages with the same keys and no leaked keys", () => {
  assert.deepEqual([...CART_LOCALES].sort(), [...LOCALE_CODES].sort());
  const en = getCart("en");
  const keys = Object.keys(en);
  assert.ok(keys.length >= 59, "the full set of labels");
  const sameAsEnglishOk = new Set(["vi.baseName", "fr.emailT", "id.domBrand"]);
  for (const code of LOCALE_CODES) {
    const dict = getCart(code);
    assert.deepEqual(Object.keys(dict).sort(), [...keys].sort(), `${code}: same keys as English`);
    for (const key of keys) {
      const v = dict[key];
      assert.equal(typeof v, "string", `${code}.${key}`);
      assert.ok(v.trim().length >= 2, `${code}.${key} is not empty`);
      assert.notEqual(v, key, `${code}.${key} is not the raw key`);
      assert.doesNotMatch(v, /undefined|\[object|\{\w+\}|\bnull\b/, `${code}.${key} has no unresolved placeholder`);
      noJargon(v, `${code}.${key} has no technical jargon: ${v}`);
      assert.doesNotMatch(v, /\bnode\b/i, `${code}.${key}`);
      if (code !== "en" && !sameAsEnglishOk.has(`${code}.${key}`) && !/^(sumT|perYear)$/.test(key)) {
        assert.notEqual(v, en[key], `${code}.${key} is translated, not an English copy`);
      }
    }
    // Amounts come from cart.ts, never from the copy; only the one-line note names the currency.
    for (const key of keys) {
      if (key === "fine") continue;
      assert.doesNotMatch(dict[key], /[$€£¥]|USD|\d{3,}/, `${code}.${key} carries no price`);
    }
    assert.match(dict.fine, /USD/, `${code}.fine names the currency`);
  }
  assert.equal(getCart("xx"), getCart("en"), "an unknown language falls back to English");
  for (const code of ["ar", "fa", "ur"]) assert.equal(localeDir(code), "rtl");
});

test("R24-10: the Arabic and right-to-left language wording stays plain, with the AI-translation note", () => {
  const en = getCart("en");
  assert.match(en.langRtl, /right-to-left/);
  assert.match(en.langNote, /AI/);
  assert.match(en.langNote, /not a certified human translation/);
  assert.match(en.emailForwardNote, /Receive only/);
  assert.match(en.emailFullNote, /paid directly to the provider/);
  assert.match(en.domOwnNote, /for free/);
  assert.match(en.domMin, /2 years minimum/);
  assert.equal(en.aiTag, "Coming soon");
  assert.match(en.fine, /confirmed in writing before work starts/);
  assert.match(en.fine, /quoted separately/);
  assert.match(en.t1, /paid at cost/);
  assert.match(en.t2, /certified translation are not included/);
  assert.match(en.t3, /start payment and the balance before launch/);
  assert.match(en.t4, /quoted separately/);
});

test("R24-11: the main UI has no jargon and no three-tier remnants", () => {
  // Visible text of the pricing, enquiry and cart views comes from the dictionaries above, never from literals.
  for (const [name, src] of [["V2Pricing", pricing], ["V2Enquiry", enquiry], ["V2Domain", domain], ["V2Cart", cartUi]]) {
    const literals = [...stripComments(src).matchAll(/>\s*([A-Za-z][A-Za-z .,'&-]*[A-Za-z])\s*</g)].map((m) => m[1]);
    assert.deepEqual(literals, [], `${name} has literal text between tags`);
    noJargon(stripComments(src), `${name} mentions no jargon`);
  }
  // The old three packages, the market switch and the old extras are gone from the v2 code.
  const code = stripComments([pricing, enquiry, exp, assemble, types, domain, cartUi].join("\n"));
  assert.doesNotMatch(code, /useStudioMarket|MARKETS|PACKAGE_KEYS|formatMoney|getMarket|marketName|planNames|V2Plan|V2Extra|togglePlan|toggleExtra|getPick|pick-i18n|\bpk[123M]\b|\bpx[A-Z]|ext\.i[1-8]\b|ext\.x[1-6]\b/);
  assert.doesNotMatch(code, /copy\.scope|scope: \{/);
  for (const gone of ["V2_PLANS", "V2_EXTRAS", "togglePlan", "toggleExtra", "isV2Plan", "isV2Extra"]) assert.equal(v2[gone], undefined, `${gone} is not exported from v2.ts`);
  assert.equal(existsSync(new URL(V2 + "V2Extras.tsx", root)), false);
  assert.equal(existsSync(new URL("src/lib/studio/pick-i18n.ts", root)), false);
  assert.doesNotMatch(css, /\.v2-pr-card|\.v2-pr-pick|\.v2-easy|\.v2-pr-sum|\.v2-pr-cta/, "no styles for the old plan cards");
  // One price: no currency chooser, and every amount is formatted by cart.ts.
  assert.doesNotMatch(pricing, /<select/);
  assert.match(pricing, /formatUsd\(PRICES\.base\)/);
  // Boundaries live in one collapsed fold at the bottom.
  assert.equal((pricing.match(/<details/g) ?? []).length, 1);
  assert.doesNotMatch(pricing, /<details[^>]*\sopen[\s>=]/, "the fold starts closed");
  assert.ok(pricing.indexOf("<details") > pricing.indexOf("<CartLines"), "the fold comes after the estimate");
});

test("R24-12: four actions, no Menu button, and the phone language sheet is still outside the bar", () => {
  assert.doesNotMatch(exp, /<Menu\b|copy\.menu|openMenu|V2MenuBody|kind: "menu"/);
  const bar = exp.slice(exp.indexOf('<nav className="v2-bar"'), exp.indexOf("</nav>", exp.indexOf('<nav className="v2-bar"')));
  assert.equal((bar.match(/<li\b/g) ?? []).length, 5, "SR Insight, Smart site, pricing, language, enquire");
  assert.equal((exp.match(/data-v2-focus=""/g) ?? []).length, 5);
  assert.match(switcher, /import \{ createPortal \} from "react-dom"/);
  assert.match(switcher, /open && \(variant === "bar" \? createPortal\(popup, document\.body\) : popup\)/);
  assert.match(switcher, /fontSize: 16/);
  assert.match(switcher, /minHeight: 44/);
});

test("R24-12b: the logo link does not prefetch its own page (a static export has no prefetch files, so it would log a 404)", () => {
  assert.match(exp, /<Link href=\{home\} prefetch=\{false\} className="v2-logo"/);
  assert.doesNotMatch(exp, /<Link(?![^>]*prefetch=\{false\})/, "every Link in the v2 page opts out of prefetching");
});

test("R24-13: brochure and video show the style link to the chosen website; no files are invented", () => {
  assert.match(pricing, /const showStyle = cart\.brochure \|\| cart\.video/);
  assert.match(pricing, /\{dict\.styleSame\}/);
  assert.match(pricing, /\{templateTitle\}/);
  assert.match(pricing, /styles\.map\(\(tag\) =>/, "the style chips are the template's own style tags");
  assert.match(exp, /styles=\{card\.styles\} styleNames=\{copy\.styles\}/);
  assert.match(assemble, /styleNamesEn/);
  assert.doesNotMatch(pricing + enquiry, /\.mp4|\.pdf|href="\/studio-previews/, "no brochure or video file is linked");
});

// ---- The read-only address lookup (Cloudflare Pages Functions) ---------------------

const FN_DIR = "functions/api/domains/";
const GOOD_ENV = { CF_ACCOUNT_ID: "0123456789abcdef0123456789abcdef", CF_REGISTRAR_READ_TOKEN: "not-a-real-token" };

const sample = {
  success: true,
  result: {
    domains: [
      { name: "acmemetals.co.th", registrable: false, reason: "extension_not_supported_via_api" },
      { name: "acmemetals.ai", registrable: true, tier: "standard", pricing: { currency: "USD", registration_cost: "75.00", renewal_cost: "75.00" } },
      { name: "acmemetals.com", registrable: true, tier: "standard", pricing: { currency: "USD", registration_cost: "10.44", renewal_cost: "10.44" } },
      { name: "acme.com", registrable: true, tier: "premium", pricing: { currency: "USD", registration_cost: "5000.00", renewal_cost: "5000.00" } },
      { name: "taken.com", registrable: false, reason: "domain_unavailable" },
    ],
  },
};

async function withFetch(handler, run) {
  const calls = [];
  const original = globalThis.fetch;
  globalThis.fetch = async (url, init = {}) => {
    calls.push({ url: String(url), method: init.method ?? "GET", headers: init.headers ?? {}, body: init.body ?? null });
    return handler(url, init);
  };
  try {
    return { calls, result: await run() };
  } finally {
    globalThis.fetch = original;
  }
}

const ask = (fn, path, env) => fn({ request: new Request(`https://sr-studio-preview.pages.dev${path}`), env });
const json = async (res) => JSON.parse(await res.text());

test("R24-14: with no credentials both functions answer 200 { configured: false } and call nothing", async () => {
  for (const env of [{}, { CF_ACCOUNT_ID: "0123456789abcdef0123456789abcdef" }, { CF_REGISTRAR_READ_TOKEN: "x" }, { CF_ACCOUNT_ID: " ", CF_REGISTRAR_READ_TOKEN: " " }, { CF_ACCOUNT_ID: "not-hex", CF_REGISTRAR_READ_TOKEN: "x" }]) {
    const { calls, result } = await withFetch(() => new Response("{}"), async () => [await ask(searchGet, "/api/domains/search?q=acme", env), await ask(checkGet, "/api/domains/check?domains=acme.com", env)]);
    assert.equal(calls.length, 0, "no request leaves the server");
    for (const res of result) {
      assert.equal(res.status, 200);
      assert.deepEqual(await json(res), { configured: false, domains: [] });
      assert.match(res.headers.get("Cache-Control"), /max-age=\d+/);
      assert.match(res.headers.get("X-Robots-Tag"), /noindex/);
      assert.match(res.headers.get("Content-Type"), /application\/json/);
    }
  }
});

test("R24-15: when configured, search is a GET to domain-search and check a POST to domain-check, nothing else", async () => {
  const { calls, result } = await withFetch(() => new Response(JSON.stringify(sample), { status: 200 }), async () => [
    await ask(searchGet, "/api/domains/search?q=AcmeMetals", GOOD_ENV),
    await ask(checkGet, "/api/domains/check?domains=acmemetals.com,ACMEMETALS.ai,bad name,acmemetals.com", GOOD_ENV),
  ]);
  assert.equal(calls.length, 2);
  assert.equal(calls[0].method, "GET");
  assert.equal(calls[0].url, `https://api.cloudflare.com/client/v4/accounts/${GOOD_ENV.CF_ACCOUNT_ID}/registrar/domain-search?q=acmemetals&limit=12`);
  assert.equal(calls[1].method, "POST");
  assert.equal(calls[1].url, `https://api.cloudflare.com/client/v4/accounts/${GOOD_ENV.CF_ACCOUNT_ID}/registrar/domain-check`);
  assert.deepEqual(JSON.parse(calls[1].body), { domains: ["acmemetals.com", "acmemetals.ai"] }, "names are tidied, de-duplicated and validated");
  for (const call of calls) {
    assert.doesNotMatch(call.url, /registrations/, "never the registration endpoint");
    assert.equal(call.headers.Authorization, `Bearer ${GOOD_ENV.CF_REGISTRAR_READ_TOKEN}`);
  }
  const [search, check] = await Promise.all(result.map(json));
  assert.equal(search.configured, true);
  assert.equal(check.configured, true);
  assert.equal(check.domains.length, 5);
  // Registrable names first, then the cheapest; the .ai name carries its two-year minimum.
  assert.deepEqual(search.domains.slice(0, 3).map((d) => d.name), ["acmemetals.com", "acmemetals.ai", "acme.com"]);
  const ai = search.domains.find((d) => d.name === "acmemetals.ai");
  assert.equal(ai.minYears, 2);
  assert.equal(ai.firstYear, 75);
  assert.equal(ai.supported, true);
  assert.equal(search.domains.find((d) => d.name === "acme.com").supported, false, "a premium name is checked by hand");
  const th = search.domains.find((d) => d.name === "acmemetals.co.th");
  assert.equal(th.registrable, false);
  assert.equal(th.supported, false);
  // The token is never sent to the page.
  for (const res of [search, check]) assert.doesNotMatch(JSON.stringify(res), /not-a-real-token|Bearer|0123456789abcdef/);
});

test("R24-16: bad input, a failing lookup and a timeout all degrade to an empty 200", async () => {
  // Invalid keyword: refused before any request.
  for (const q of ["", "a", "x".repeat(41), "acme metals", "acme.com", "../etc", "<b>", "-acme"]) {
    const { calls, result } = await withFetch(() => new Response("{}"), () => ask(searchGet, `/api/domains/search?q=${encodeURIComponent(q)}`, GOOD_ENV));
    assert.equal(calls.length, 0, JSON.stringify(q));
    assert.equal(result.status, 200);
    assert.deepEqual((await json(result)).domains, []);
  }
  const none = await withFetch(() => new Response("{}"), () => ask(checkGet, "/api/domains/check?domains=nope,also%20no", GOOD_ENV));
  assert.equal(none.calls.length, 0);
  assert.equal(none.result.status, 200);
  // Upstream error, unreadable body, network failure: still 200, nothing cached.
  for (const handler of [() => new Response("denied", { status: 403 }), () => new Response("not json", { status: 200 }), () => { throw new Error("offline"); }]) {
    const { result } = await withFetch(handler, () => ask(searchGet, "/api/domains/search?q=acme", GOOD_ENV));
    assert.equal(result.status, 200);
    const body = await json(result);
    assert.equal(body.configured, true);
    assert.deepEqual(body.domains, []);
    assert.equal(result.headers.get("Cache-Control"), "no-store");
  }
});

test("R24-17: the functions folder is read-only by construction", () => {
  const files = readdirSync(new URL(FN_DIR, root)).filter((f) => f.endsWith(".ts"));
  assert.deepEqual(files.sort(), ["_shared.ts", "check.ts", "search.ts"]);
  const sources = Object.fromEntries(files.map((f) => [f, stripComments(read(FN_DIR + f))]));
  for (const [file, src] of Object.entries(sources)) {
    assert.doesNotMatch(src, /registrations|\/register\b|\bcheckout\b|\/payments?\b|\/billing|transfer/i, `${file} never touches a write or charge endpoint`);
    assert.doesNotMatch(src, /method:\s*"(PUT|PATCH|DELETE)"/, `${file}: no write method`);
    assert.doesNotMatch(src, /onRequest(Post|Put|Patch|Delete)\b|export (const|async function) onRequest\b/, `${file}: GET only`);
    assert.doesNotMatch(src, /console\./, `${file} logs nothing (the token must never reach a log)`);
  }
  assert.match(sources["search.ts"], /export const onRequestGet/);
  assert.match(sources["check.ts"], /export const onRequestGet/);
  assert.doesNotMatch(sources["_shared.ts"], /export (const|async function) onRequest/, "the helper is not a route");
  // Exactly the two lookup endpoints, and POST only for the check.
  const urls = [...sources["_shared.ts"].matchAll(/registrar\/([a-z-]+)/g)].map((m) => m[1]).sort();
  assert.deepEqual(urls, ["domain-check", "domain-search"]);
  assert.equal((sources["_shared.ts"].match(/method: "POST"/g) ?? []).length, 1);
  // Environment variable names, no secret in the repository, a timeout, a cache header.
  assert.match(sources["_shared.ts"], /CF_ACCOUNT_ID/);
  assert.match(sources["_shared.ts"], /CF_REGISTRAR_READ_TOKEN/);
  assert.match(sources["_shared.ts"], /AbortController/);
  assert.match(sources["_shared.ts"], /Cache-Control/);
  assert.match(sources["_shared.ts"], /X-Robots-Tag/);
  assert.doesNotMatch(Object.values(sources).join("\n"), /Bearer [A-Za-z0-9_-]{20,}|["'][A-Za-z0-9_-]{40}["']/, "no token in the code");
  // No frontend file holds an account id or a key.
  for (const src of [pricing, domain, cartUi, exp]) assert.doesNotMatch(src, /CF_ACCOUNT_ID|CF_REGISTRAR|Bearer|[a-f0-9]{32}/);
  // Only the lookup address is called from the page.
  assert.doesNotMatch(stripComments(domain), /api\.cloudflare\.com|registrar\//);
});

test("R24-18: the preview deploy ships the functions and the isolation stays in place", () => {
  const deploy = read("scripts/studio/deploy-pages.mjs");
  assert.match(deploy, /sr-studio-preview/);
  assert.match(deploy, /cwd/, "wrangler runs from the repository root, so the root functions folder is bundled");
  const ops = read("docs/studio/OPERATIONS.md");
  assert.match(ops, /CF_ACCOUNT_ID/);
  assert.match(ops, /CF_REGISTRAR_READ_TOKEN/);
  assert.match(ops, /read-only/i);
});

test("R24-19: production Next routes serve /api/domains from the shared read-only lookup", () => {
  const searchRoute = read("src/app/api/domains/search/route.ts");
  const checkRoute = read("src/app/api/domains/check/route.ts");
  assert.match(searchRoute, /functions\/api\/domains\/search/);
  assert.match(checkRoute, /functions\/api\/domains\/check/);
  for (const [name, route] of [["search", searchRoute], ["check", checkRoute]]) {
    assert.match(route, /export const dynamic = "force-dynamic"/, name);
    assert.match(route, /export function GET/, name);
    assert.match(route, /export function OPTIONS/, name);
    assert.match(route, /export function POST/, name);
    assert.match(route, /X-Robots-Tag": "noindex, nofollow"/, name);
  }
  assert.doesNotMatch(read("next.config.ts"), /sr-studio-preview\.pages\.dev/, "production/preview do not depend on the isolated preview host");
});
