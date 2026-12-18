import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight, House, Mail, Package, Wrench } from "lucide-react";
import type { StudioTemplate, TemplateSlug } from "@/lib/studio/core";
import { getDict, localeDir, type LocaleCode } from "@/lib/studio/i18n";
import { getDemoContent } from "@/lib/studio/demo-i18n";
import { getDemoNote } from "@/lib/studio/demo-notes";
import { getExt } from "@/lib/studio/ext-i18n";
import { getGrowth } from "@/lib/studio/growth-i18n";
import { TOOL_KEY, industryLabel as labelFor } from "@/lib/studio/catalog";
import { DemoCompany } from "./DemoCompany";
import { DemoTool } from "./DemoTool";
import { AppBar, type AppBarItem } from "./AppBar";
import { StudioBackLink } from "./v2/V2Return";
import { V2SampleDock } from "./v2/V2SampleEnquire";
import { SiteUpdates } from "./SiteUpdates";
import { SiteAssistantSlot } from "./SiteAssistantSlot";
import { DEFAULT_SITE_ASSISTANT_CONFIG, resolveAssistantConfig, resolveUpdatesConfig } from "@/lib/studio/site-integrations";
import { buildAssistantScript, buildUpdatesSection } from "@/lib/studio/site-integrations-i18n";
import { hashFor, v2Path, v2SamplePath } from "@/lib/studio/v2";

type Mode = "swiss" | "obsidian" | "euro" | "nippon" | "heavy" | "glass";
export type DemoSection = "" | "products" | "services" | "contact";

const MODE: Record<TemplateSlug, Mode> = {
  "engineering-testing": "swiss",
  "industrial-equipment": "obsidian",
  trading: "euro",
  "professional-services": "nippon",
  "construction-steel": "heavy",
  "building-materials-precast": "glass",
};

const MODE_STYLE_NAME: Record<TemplateSlug, string> = {
  "engineering-testing": "A · Swiss Grid",
  "industrial-equipment": "B · Obsidian HUD",
  trading: "C · Euro Precision",
  "construction-steel": "E · Heavy Force",
  "building-materials-precast": "F · Liquid App",
  "professional-services": "D · Nippon Book",
};

const SPECS: Record<TemplateSlug, [string, string][]> = {
  "engineering-testing": [
    ["Accreditation scope", "Listed per method, on request"],
    ["Test methods", "ASTM · EN · ISO · GB as applicable"],
    ["Reports", "Traceable to sample and instrument"],
    ["Turnaround", "Confirmed at quotation"],
  ],
  "industrial-equipment": [
    ["Machines", "CNC centers · press brakes"],
    ["Tolerance focus", "Documented per model"],
    ["Delivery", "FOB / CIF quotation on request"],
    ["Support", "Spare parts program"],
  ],
  trading: [
    ["Product lines", "Steel coils · sections · fasteners"],
    ["Inspection", "Pre-shipment checks available"],
    ["Documents", "Full export pack per shipment"],
    ["Markets", "Quoted per destination"],
  ],
  "construction-steel": [
    ["Fabrication", "Cutting · welding · coating"],
    ["Traceability", "Heat-number linked certificates"],
    ["Standards", "EN 10204 3.1 documentation"],
    ["Delivery", "Project-lot packing and marking"],
  ],
  "building-materials-precast": [
    ["Elements", "Panels · slabs · custom molds"],
    ["Curing", "Controlled, documented cycle"],
    ["QC", "Batch records per element"],
    ["Delivery", "Site-sequenced loads"],
  ],
  "professional-services": [
    ["Engagements", "Scoped, written, fixed-fee options"],
    ["Reporting", "Evidence-based, plain language"],
    ["Languages", "EN · ES · TH · ZH · AR review"],
    ["Scheduling", "Confirmed at engagement"],
  ],
};

const P = "/assets/photography";
const ITEM_IMAGES: Record<TemplateSlug, string[]> = {
  "engineering-testing": [`${P}/86382741.jpg`, `${P}/42140609.jpg`, `${P}/calibration-sticker-measurement-tolerance-cover.jpg`],
  "industrial-equipment": [`${P}/51872404.jpg`, "/images/blog/machinery-fat-automated-packing-station-desktop.jpg", `${P}/25685217.jpg`],
  trading: ["/images/blog/coc-mill-sheet-steel-coils-desktop.jpg", "/images/blog/bolted-joint-bridge-structural-steel-desktop.jpg", `${P}/plywood-crate-solid-wood-skids-ispm15-cover.jpg`],
  "construction-steel": ["/images/blog/bolted-joint-bridge-structural-steel-desktop.jpg", "/images/blog/coc-mill-sheet-steel-coils-desktop.jpg", "/images/hero-factory-audit.png"],
  "building-materials-precast": [`${P}/71696178.jpg`, "/images/precast-inspection.png", "/images/hero-factory-audit.png"],
  "professional-services": [`${P}/154183182.jpg`, "/images/blog/seller-invoice-records-desktop.jpg", `${P}/185090384.jpg`],
};
const SERVICE_IMAGES: Record<TemplateSlug, string[]> = {
  "engineering-testing": [`${P}/110834399.jpg`, `${P}/15925055.jpg`, `${P}/49889480.jpg`],
  "industrial-equipment": ["/images/blog/machinery-fat-automated-packing-station-desktop.jpg", `${P}/3521780.jpg`, "/images/blog/seller-invoice-factory-desktop.jpg"],
  trading: ["/images/blog/coc-mill-sheet-port-inspection-desktop.jpg", "/images/blog/seller-invoice-records-desktop.jpg", `${P}/packing-list-weight-container-vgm-cover.jpg`],
  "construction-steel": ["/images/blog/bolted-joint-bridge-structural-steel-desktop.jpg", "/images/blog/coc-mill-sheet-steel-coils-desktop.jpg", `${P}/plywood-crate-solid-wood-skids-ispm15-cover.jpg`],
  "building-materials-precast": [`${P}/71696178.jpg`, "/images/precast-inspection.png", `${P}/plywood-crate-solid-wood-skids-ispm15-cover.jpg`],
  "professional-services": [`${P}/80266869.jpg`, `${P}/154183182.jpg`, `${P}/185090384.jpg`],
};
const HERO_OVERRIDE: Partial<Record<TemplateSlug, string>> = {
  "construction-steel": "/images/blog/bolted-joint-bridge-structural-steel-desktop.jpg",
  "professional-services": `${P}/80266869.jpg`,
};
export { MODE_STYLE_NAME };

// `v2` renders the sample as a sub-page of the v2 experience: its pages live under
// /studio/{locale}/v2/sample/..., the enquiry, credits and privacy links open the
// matching v2 views, and the exits lead back to the v2 deck. Without it the sample
// is the classic /demo route (kept for builds that still serve the classic pages).
export function DemoSite({ tpl, section, locale, prefix, v2 = false }: { tpl: StudioTemplate; section: DemoSection; locale: LocaleCode; prefix: string; v2?: boolean }) {
  const dict = getDict(locale);
  const content = getDemoContent(locale, tpl.slug);
  const mode = MODE[tpl.slug];
  const base = v2 ? v2SamplePath(locale, tpl.slug) : `${prefix}/demo/${tpl.slug}`;
  const enquireHref = v2 ? v2Path(locale) + hashFor({ kind: "enquiry", slug: tpl.slug }) : `${prefix}/request?template=${tpl.slug}`;
  const creditsHref = v2 ? v2Path(locale) + hashFor({ kind: "info", page: "credits" }) : `${prefix}/credits`;
  const privacyHref = v2 ? v2Path(locale) + hashFor({ kind: "info", page: "privacy" }) : `${prefix}/privacy`;
  const company = tpl.demoCompany.replace(" (demo)", "");
  const items = section === "services" ? content.services : content.products;
  const specs = SPECS[tpl.slug];
  const heroSrc = HERO_OVERRIDE[tpl.slug] || tpl.image;
  const svcImgFor = (i: number) => SERVICE_IMAGES[tpl.slug][i % SERVICE_IMAGES[tpl.slug].length];
  const imgFor = (i: number) => (section === "services" ? svcImgFor(i) : ITEM_IMAGES[tpl.slug][i % ITEM_IMAGES[tpl.slug].length]);
  const dark = mode === "obsidian" || mode === "heavy";
  const note = getDemoNote(locale, tpl.slug);
  const industryLabel = labelFor(dict, tpl.slug);
  const ext = getExt(locale);
  const growth = getGrowth(locale);
  const backToV2 = growth.v2Back;
  // The two standard "living website" parts (contracts in lib/studio/site-integrations.ts). The samples use
  // the defaults: static example updates and a scripted assistant preview, with no request and no external script.
  const updatesConfig = resolveUpdatesConfig(tpl.slug);
  const updates = buildUpdatesSection({ locale, slug: tpl.slug, config: updatesConfig, products: content.products, services: content.services, images: ITEM_IMAGES[tpl.slug] });
  const assistantConfig = resolveAssistantConfig(DEFAULT_SITE_ASSISTANT_CONFIG);
  const assistantScript = buildAssistantScript({ locale, products: content.products, config: assistantConfig });
  const accent = mode === "obsidian" ? "#38bdf8" : mode === "euro" ? "#d92323" : mode === "heavy" ? "#f5b301" : mode === "swiss" ? "#ff4d00" : mode === "glass" ? "#2563eb" : "#1c5c46";
  const brand = <DemoCompany name={company} demoLabel={dict.demoWord} />;
  const tool = <DemoTool slug={tpl.slug} ext={ext} title={String(ext[TOOL_KEY[tpl.slug]])} products={content.products} />;

  const nav: [string, string, DemoSection][] = [
    [dict.dHome, base, ""],
    [dict.dProducts, `${base}/products`, "products"],
    [dict.dServices, `${base}/services`, "services"],
    [dict.dContact, `${base}/contact`, "contact"],
  ];
  const links = nav.map(([label, href, key]) => (
    <a key={key} href={href} aria-current={section === key ? "page" : undefined}>{label}</a>
  ));

  // Phone bottom bar: the template's own four pages. On the v2 sample the Studio exit and the
  // enquiry are not part of the template's navigation: they live in the floating dock (V2SampleDock).
  const barItems: AppBarItem[] = [
    { key: "", label: dict.dHome, href: base, icon: <House size={20} aria-hidden="true" />, current: section === "" },
    { key: "products", label: dict.dProducts, href: `${base}/products`, icon: <Package size={20} aria-hidden="true" />, current: section === "products" },
    { key: "services", label: dict.dServices, href: `${base}/services`, icon: <Wrench size={20} aria-hidden="true" />, current: section === "services" },
    { key: "contact", label: dict.dContact, href: `${base}/contact`, icon: <Mail size={20} aria-hidden="true" />, current: section === "contact", primary: !v2 },
    ...(v2
      ? []
      : [{
          key: "exit",
          label: "Studio",
          node: (
            <StudioBackLink locale={locale} slug={tpl.slug} forceV2={v2} href={prefix} ariaLabel={dict.dExit} v2AriaLabel={backToV2}>
              <ArrowLeft size={20} aria-hidden="true" className="ab-flip" />
              <span>Studio</span>
            </StudioBackLink>
          ),
        } satisfies AppBarItem]),
  ];

  // The specifications are English sample data; other languages show none rather than
  // repeating the page note on every row.
  const specTable = locale === "en" ? (
    <div className="mx-spec" style={{ margin: "26px 0 8px" }}>
      {specs.map(([k, v]) => (
        <div key={k}><span style={{ fontWeight: 700 }}>{k}</span><span style={{ textAlign: "end" }}>{v}</span></div>
      ))}
    </div>
  ) : null;

  const listing = (
    <>
      {mode === "swiss" && (
        <div className="mx-grid4 mx-swiss-grid" style={{ marginTop: 22 }}>
          {items.map((item, i) => (
            <article key={item} className="mx-swiss-cell">
              <p className="mx-swiss-num">0{i + 1}</p>
              <h3>{item}</h3>
            </article>
          ))}
        </div>
      )}
      {mode === "obsidian" && (
        <div className="mx-hud-grid">
          {items.map((item, i) => (
            <article key={item} className="mx-hud-cell">
              <p className="mx-hud-num">0{i + 1}</p>
              <h3>{item}</h3>
            </article>
          ))}
        </div>
      )}
      {mode === "euro" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))", gap: 16, marginTop: 22 }}>
          {items.map((item, i) => (
            <article key={item} className="mx-euro-card">
              <Image src={imgFor(i)} alt={item} width={640} height={300} loading="eager" className="mx-thumb" />
              <div className="b">
                <p className="mx-euro-num">0{i + 1}</p>
                <h3>{item}</h3>
              </div>
            </article>
          ))}
        </div>
      )}
      {mode === "nippon" && (
        <div style={{ marginTop: 14 }}>
          {items.map((item, i) => (
            <div key={item} className="mx-nippon-row">
              <Image src={imgFor(i)} alt={item} width={208} height={132} loading="eager" style={{ width: 104, height: 66, objectFit: "cover" }} />
              <div style={{ flex: 1 }}>
                <h3><bdi dir="ltr">0{i + 1}</bdi> / {item}</h3>
              </div>
              <ArrowRight size={20} />
            </div>
          ))}
        </div>
      )}
      {mode === "heavy" && (
        <div style={{ marginTop: 18 }}>
          {items.map((item, i) => (
            <article key={item} className="mx-slab">
              <span className="n">{i + 1}</span>
              <Image src={imgFor(i)} alt={item} width={220} height={128} loading="eager" style={{ width: 110, height: 64, objectFit: "cover" }} />
              <div>
                <h3>{item}</h3>
              </div>
            </article>
          ))}
        </div>
      )}
      {mode === "glass" && (
        <div>
          {items.map((item, i) => (
            <article key={item} className="mx-glass-card">
              <Image src={imgFor(i)} alt={item} width={208} height={208} loading="eager" style={{ width: 104, height: 104, objectFit: "cover", borderRadius: 12 }} />
              <div>
                <p className="mx-kick" style={{ color: "#2563eb" }}>0{i + 1}</p>
                <h3>{item}</h3>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );

  return (
    <div className={`ws-page mx mx-${mode} has-ab${v2 ? " has-dock" : ""}`} dir={localeDir(locale)} lang={locale}>
      <div className="dc-exit">
        <span><span className="dc-badge">DEMO</span>&nbsp; {dict.dDemoNote}</span>
        {!v2 && (
          <span className="dc-exit-links">
            <StudioBackLink locale={locale} slug={tpl.slug} forceV2={v2} href={prefix} v2Children={<>{backToV2} <ArrowUpRight size={13} style={{ display: "inline" }} /></>}>
              {dict.dExit} <ArrowUpRight size={13} style={{ display: "inline" }} />
            </StudioBackLink>
          </span>
        )}
      </div>
      {mode === "glass" ? (
        <header style={{ position: "relative" }}>
          <div className="mx-pill">
            <a href={base} className="mx-brand">{brand}<small>{industryLabel}</small></a>
            <span style={{ flex: 1 }} />
            <nav className="mx-nav" aria-label={ext.aMain}>{links}</nav>
            <details className="mx-menu" style={{ color: "#16202b" }}>
              <summary>{dict.dMenu}</summary>
              <nav aria-label={ext.aMain}>{links}</nav>
            </details>
          </div>
        </header>
      ) : (
        <header className="mx-head">
          <a href={base} className="mx-brand">
            {brand}
            <small>{industryLabel}</small>
          </a>
          <nav className="mx-nav" aria-label={ext.aMain}>{links}</nav>
          <details className="mx-menu">
            <summary>{dict.dMenu}</summary>
            <nav aria-label={ext.aMain}>{links}</nav>
          </details>
        </header>
      )}

      {section === "" && mode === "swiss" && (
        <>
          <div className="mx-swiss-hero">
            <Image src={heroSrc} alt={industryLabel} width={1600} height={720} priority style={{ width: "100%", height: "min(520px,64vw)", objectFit: "cover" }} />
            <div className="mx-swiss-title">
              <p className="mx-kick" style={{ color: "#ff4d00" }}>{brand}</p>
              <h1 className="mx-huge">{content.tagline}</h1>
            </div>
          </div>
          <div className="mx-wrap">
            <div className="mx-grid4 mx-swiss-grid">
              {content.products.map((p, i) => (
                <article key={p} className="mx-swiss-cell">
                  <p className="mx-swiss-num">0{i + 1}</p><h3>{p}</h3>
                </article>
              ))}
            </div>
            <div className="mx-swiss-block">
              <p className="mx-kick">{brand} · {industryLabel}</p>
              <h2 style={{ fontSize: 28, fontWeight: 900, textTransform: "uppercase", margin: "8px 0" }}>{content.services.join(" · ")}</h2>
              <p style={{ opacity: 0.85, lineHeight: 1.6 }}>{content.about}</p>
              <a href={`${base}/contact`} className="mx-cta" style={{ background: "#ff4d00", color: "#fff" }}>{dict.dContact} <ArrowRight size={17} /></a>
            </div>
          </div>
        </>
      )}

      {section === "" && mode === "obsidian" && (
        <div className="mx-wrap">
          <div className="mx-obs-hero">
            <Image src={heroSrc} alt={industryLabel} width={1600} height={700} priority style={{ width: "100%", height: "min(430px,58vw)", objectFit: "cover", borderRadius: 10 }} />
            <div className="mx-obs-title">
              <p className="mx-kick">{industryLabel}</p>
              <h1 className="mx-huge">{content.tagline}</h1>
            </div>
          </div>
          <div className="mx-hud">
            <p className="mx-kick">{brand} · {industryLabel}</p>
            <div className="mx-hud-grid">
              {content.products.map((p, i) => (
                <article key={p} className="mx-hud-cell">
                  <p className="mx-hud-num">0{i + 1}</p><h3>{p}</h3>
                </article>
              ))}
            </div>
            <p style={{ color: "#9db2c3", lineHeight: 1.65, marginTop: 16, maxWidth: 640 }}>{content.about}</p>
            <a href={`${base}/products`} className="mx-cta" style={{ background: "#38bdf8", color: "#04121e", borderRadius: 8 }}>{dict.dBrowse} <ArrowRight size={17} /></a>
          </div>
        </div>
      )}

      {section === "" && mode === "euro" && (
        <>
          <div className="mx-euro-hero">
            <Image src={heroSrc} alt={industryLabel} width={1600} height={700} priority style={{ width: "100%", height: "min(440px,60vw)", objectFit: "cover" }} />
            <div className="mx-euro-title">
              <p className="mx-kick">{industryLabel}</p>
              <h1 className="mx-huge">{content.tagline}</h1>
              <a href={`${base}/products`} className="mx-cta" style={{ background: "#d92323", color: "#fff", borderRadius: 4 }}>{dict.dViewProducts} <ArrowRight size={17} /></a>
            </div>
          </div>
          <div className="mx-wrap">
            <h2 style={{ fontSize: 20, fontWeight: 900, textTransform: "uppercase", margin: "26px 0 4px" }}>
              {dict.dProducts}
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))", gap: 16 }}>
              {content.products.map((p, i) => (
                <article key={p} className="mx-euro-card">
                  <Image src={imgFor(i)} alt={p} width={640} height={300} loading="eager" className="mx-thumb" />
                  <div className="b"><p className="mx-euro-num">0{i + 1}</p><h3>{p}</h3></div>
                </article>
              ))}
            </div>
            <div className="mx-euro-band">
              <div>
                <h3 style={{ fontSize: 19, fontWeight: 900, textTransform: "uppercase" }}>{brand}</h3>
                <p style={{ opacity: 0.85, marginTop: 4 }}>{content.about}</p>
              </div>
              <a href={`${base}/contact`} className="mx-cta" style={{ background: "#d92323", color: "#fff", borderRadius: 4, marginTop: 0 }}>{dict.dEnquire} <ArrowRight size={17} /></a>
            </div>
          </div>
        </>
      )}

      {section === "" && mode === "nippon" && (
        <div className="mx-wrap">
          <div className="mx-nippon-hero">
            <div className="mx-nippon-rule">
              <p className="mx-kick" style={{ color: "#1c5c46" }}>{industryLabel}</p>
              <h1 className="mx-huge">{content.tagline}</h1>
              <p style={{ fontFamily: "Arial", lineHeight: 1.65, color: "#4c5752" }}>{content.about}</p>
              <a href={`${base}/services`} className="mx-cta" style={{ background: "#1c5c46", color: "#fff", fontFamily: "Arial" }}>{dict.dOurServices} <ArrowRight size={17} /></a>
            </div>
            <Image src={heroSrc} alt={industryLabel} width={1100} height={680} priority style={{ width: "100%", height: 340, objectFit: "cover" }} />
          </div>
          <div>
            {content.services.map((s, i) => (
              <div key={s} className="mx-nippon-row">
                <Image src={svcImgFor(i)} alt={s} width={208} height={132} loading="eager" style={{ width: 104, height: 66, objectFit: "cover" }} />
                <div style={{ flex: 1 }}>
                  <h3><bdi dir="ltr">0{i + 1}</bdi> / {s}</h3>
                </div>
                <ArrowRight size={20} />
              </div>
            ))}
          </div>
          <div style={{ height: 30 }} />
        </div>
      )}

      {section === "" && mode === "heavy" && (
        <>
          <div className="mx-heavy-hero">
            <Image src={heroSrc} alt={industryLabel} width={1600} height={720} priority style={{ width: "100%", height: "min(460px,62vw)", objectFit: "cover", filter: "grayscale(1) contrast(1.08)" }} />
            <div className="mx-heavy-title">
              <h1 className="mx-huge">{content.tagline}</h1>
            </div>
          </div>
          <div className="mx-wrap" style={{ padding: 0 }}>
            <p className="mx-heavy-strip">{content.services.join("  |  ").toUpperCase()}</p>
          </div>
          <div style={{ paddingTop: 18 }}>
            {content.products.map((p, i) => (
              <article key={p} className="mx-slab">
                <span className="n">{i + 1}</span>
                <Image src={imgFor(i)} alt={p} width={220} height={128} loading="eager" style={{ width: 110, height: 64, objectFit: "cover" }} />
                <div><h3>{p}</h3></div>
              </article>
            ))}
          </div>
          <div className="mx-wrap" style={{ paddingBottom: 34 }}>
            <a href={`${base}/contact`} className="mx-cta" style={{ background: "#f5b301", color: "#141414" }}>{dict.dGetQuote} <ArrowRight size={17} /></a>
          </div>
        </>
      )}

      {section === "" && mode === "glass" && (
        <>
          <div className="mx-glass-hero">
            <Image src={heroSrc} alt={industryLabel} width={1600} height={900} priority style={{ width: "100%", height: "min(430px,66vw)", objectFit: "cover" }} />
          </div>
          <div className="mx-sheet">
            <nav className="mx-seg" aria-label={ext.aSections}>
              <a href={base} aria-current="page">{dict.dHome}</a>
              <a href={`${base}/products`}>{dict.dProducts}</a>
              <a href={`${base}/services`}>{dict.dServices}</a>
            </nav>
            <div style={{ maxWidth: 760, margin: "0 auto" }}>
              <p className="mx-kick" style={{ color: "#2563eb", textAlign: "center" }}>{brand}</p>
              <h1 style={{ fontSize: "clamp(26px,5vw,40px)", fontWeight: 800, textAlign: "center", margin: "8px 0" }}>{content.tagline}</h1>
              <p style={{ textAlign: "center", color: "#5a6b7a", lineHeight: 1.6 }}>{content.about}</p>
              <div style={{ marginTop: 18 }}>
                {content.products.map((p, i) => (
                  <article key={p} className="mx-glass-card">
                    <Image src={imgFor(i)} alt={p} width={208} height={208} loading="eager" style={{ width: 104, height: 104, objectFit: "cover", borderRadius: 12 }} />
                    <div>
                      <p className="mx-kick" style={{ color: "#2563eb" }}>0{i + 1}</p>
                      <h3>{p}</h3>
                    </div>
                  </article>
                ))}
              </div>
              <a href={enquireHref} className="mx-glass-cta">{dict.dGetPreview}</a>
            </div>
          </div>
        </>
      )}

      {section === "" && <div className="mx-wrap mx-tool-wrap">{tool}</div>}

      {section === "" && (mode === "obsidian" || mode === "euro" || mode === "heavy" || mode === "glass") && (
        <div className="mx-wrap" style={{ paddingTop: 8, paddingBottom: 40 }}>
          <p className="mx-kick" style={{ color: mode === "obsidian" ? "#38bdf8" : mode === "euro" ? "#d92323" : mode === "heavy" ? "#f5b301" : "#2563eb" }}>{dict.dServices}</p>
          <div style={{ marginTop: 12 }}>
            {content.services.map((s, i) => (
              <div key={s} className="mx-listrow">
                <Image src={svcImgFor(i)} alt={s} width={184} height={116} loading="eager" style={{ width: 92, height: 58, objectFit: "cover", flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: 17, fontWeight: 800 }}>{s}</h3>
                </div>
                <a href={`${base}/services`} aria-label={s} style={{ fontWeight: 800 }}>→</a>
              </div>
            ))}
          </div>
        </div>
      )}

      {(section === "products" || section === "services") && (
        <div className={mode === "glass" ? "" : "mx-wrap"} style={mode === "glass" ? { padding: "30px 16px 6px" } : { paddingTop: 30 }}>
          {mode === "glass" && (
            <nav className="mx-seg" aria-label={ext.aSections}>
              <a href={base}>{dict.dHome}</a>
              <a href={`${base}/products`} aria-current={section === "products" ? "page" : undefined}>{dict.dProducts}</a>
              <a href={`${base}/services`} aria-current={section === "services" ? "page" : undefined}>{dict.dServices}</a>
            </nav>
          )}
          <div style={mode === "glass" ? { maxWidth: 760, margin: "0 auto" } : undefined}>
            <p className="mx-kick" style={{ color: mode === "obsidian" ? "#38bdf8" : mode === "euro" ? "#d92323" : mode === "heavy" ? "#f5b301" : mode === "swiss" ? "#ff4d00" : mode === "glass" ? "#2563eb" : "#1c5c46" }}>{brand}</p>
            <h1 style={{ fontSize: "clamp(28px,4.6vw,46px)", fontWeight: 900, textTransform: mode === "nippon" ? "none" : "uppercase", letterSpacing: "-.01em", margin: "8px 0" }}>
              {section === "products" ? dict.dProducts : dict.dServices}
            </h1>
            <p style={{ opacity: 0.82, lineHeight: 1.65, maxWidth: 640 }}>{content.about} {note}</p>
            {listing}
            {section === "products" && tool}
            {mode !== "glass" ? specTable : (
              <div style={{ margin: "18px 0 30px" }}>{content.services.map((s) => (
                <div key={s} className="mx-glass-card" style={{ alignItems: "center" }}>
                  <div style={{ flex: 1 }}><strong>{s}</strong></div>
                </div>
              ))}</div>
            )}
          </div>
        </div>
      )}

      {section === "contact" && (
        <div className={mode === "glass" ? "" : "mx-wrap"} style={{ padding: "36px 0 48px" }}>
          <div style={mode === "glass" ? { maxWidth: 760, margin: "0 auto", padding: "0 16px" } : undefined}>
            <p className="mx-kick" style={{ color: mode === "obsidian" ? "#38bdf8" : mode === "euro" ? "#d92323" : mode === "heavy" ? "#f5b301" : mode === "swiss" ? "#ff4d00" : mode === "glass" ? "#2563eb" : "#1c5c46" }}>{brand}</p>
            <h1 style={{ fontSize: "clamp(28px,4.6vw,46px)", fontWeight: 900, margin: "8px 0" }}>{dict.dContact}</h1>
            <p style={{ opacity: 0.82, lineHeight: 1.65, maxWidth: 620 }}>{dict.dContactBody}</p>
            <a href={enquireHref} className="mx-cta" style={{ background: mode === "heavy" ? "#f5b301" : mode === "euro" ? "#d92323" : mode === "swiss" ? "#ff4d00" : mode === "obsidian" ? "#38bdf8" : mode === "glass" ? "#2563eb" : "#1c5c46", color: mode === "obsidian" || mode === "heavy" ? "#141414" : "#fff", borderRadius: mode === "glass" ? 14 : 6 }}>
              {dict.dGetPreview} <ArrowRight size={17} />
            </a>
          </div>
        </div>
      )}

      {section === "" && <SiteUpdates section={updates} locale={locale} accent={accent} />}

      {section === "" && (
        <section className="mx-wrap" style={{ paddingTop: 10, paddingBottom: 44 }}>
          <p className="mx-kick" style={{ color: mode === "obsidian" ? "#38bdf8" : mode === "euro" ? "#d92323" : mode === "heavy" ? "#f5b301" : mode === "swiss" ? "#ff4d00" : mode === "glass" ? "#2563eb" : "#1c5c46" }}>{industryLabel}</p>
          <h2 style={{ fontSize: "clamp(24px,3.6vw,38px)", fontWeight: 900, lineHeight: 1.12, margin: "8px 0 10px" }}>{content.tagline}</h2>
          <p style={{ lineHeight: 1.7, maxWidth: 760, opacity: 0.88 }}>{content.about} {note} {dict.dSpecNote}</p>
          <div className="mx-figs">
            {content.products.map((p, i) => (
              <figure key={p} style={{ margin: 0 }}>
                <Image src={ITEM_IMAGES[tpl.slug][i % ITEM_IMAGES[tpl.slug].length]} alt={p} width={640} height={360} loading="lazy" />
                <figcaption style={{ fontWeight: 700, fontSize: 14, padding: "8px 2px 0" }}>{p}</figcaption>
              </figure>
            ))}
            {content.services.map((s, i) => (
              <figure key={s} style={{ margin: 0 }}>
                <Image src={svcImgFor(i)} alt={s} width={640} height={360} loading="lazy" />
                <figcaption style={{ fontWeight: 700, fontSize: 14, padding: "8px 2px 0" }}>{s}</figcaption>
              </figure>
            ))}
          </div>
          {specTable}
          <a href={`${base}/contact`} className="mx-cta" style={{ background: mode === "heavy" ? "#f5b301" : mode === "euro" ? "#d92323" : mode === "swiss" ? "#ff4d00" : mode === "obsidian" ? "#38bdf8" : mode === "glass" ? "#2563eb" : "#1c5c46", color: mode === "obsidian" || mode === "heavy" ? "#141414" : "#fff" }}>{dict.dEnquire} <ArrowRight size={17} /></a>
        </section>
      )}

      <footer style={dark ? { background: "#05070a", color: "#9db2c3" } : undefined}>
        <div className="mx-foot">
          <p style={{ fontWeight: 800, fontSize: 16 }}>{brand}</p>
          <p style={{ marginTop: 10 }}>
            <a href={`${base}/products`} style={{ fontWeight: 700 }}>{dict.dProducts}</a> ·{" "}
            <a href={`${base}/services`} style={{ fontWeight: 700 }}>{dict.dServices}</a> ·{" "}
            <a href={`${base}/contact`} style={{ fontWeight: 700 }}>{dict.dContact}</a> ·{" "}
            <StudioBackLink locale={locale} slug={tpl.slug} forceV2={v2} href={prefix} style={{ fontWeight: 700 }} v2AriaLabel={backToV2}>SourceRating Studio</StudioBackLink>
          </p>
          <p style={{ marginTop: 12, opacity: 0.75 }}>
            <a href={creditsHref} style={{ fontWeight: 700, textDecoration: "underline", textUnderlineOffset: 3 }}>{dict.dLayoutNote}</a>
            {" · "}
            <a href={privacyHref} style={{ fontWeight: 700, textDecoration: "underline", textUnderlineOffset: 3 }}>{dict.navPrivacy}</a>
          </p>
        </div>
      </footer>
      <AppBar items={barItems} label={ext.aSections} />
      {v2 && (
        <V2SampleDock
          locale={locale}
          slug={tpl.slug}
          enquireHref={enquireHref}
          backLabel="Studio"
          backAriaLabel={backToV2}
          enquireLabel={dict.dEnquire}
          groupLabel="SourceRating Studio"
          tone={dark ? "dark" : "light"}
        />
      )}
      {v2 && (
        <SiteAssistantSlot
          config={assistantConfig}
          title={growth.tSupport}
          open={assistantScript.open}
          close={growth.swClose}
          hello={assistantScript.hello}
          preview={assistantScript.preview}
          note={assistantScript.note}
          questions={assistantScript.questions}
          tone={dark ? "dark" : "light"}
        />
      )}
    </div>
  );
}
