import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { getTemplate, STUDIO_TEMPLATES, type StudioTemplate, type TemplateSlug } from "@/lib/studio/core";
import { generatePageMetadata } from "@/lib/metadata";
import "../../studio.css";

export function generateStaticParams() {
  return STUDIO_TEMPLATES.flatMap((t) => [
    { path: [t.slug] },
    { path: [t.slug, "products"] },
    { path: [t.slug, "services"] },
    { path: [t.slug, "contact"] },
  ]);
}

// Six recovered mode families (sanitized ports; layouts inspired by the
// owner's private AN-THAI six-template reference, all code/copy/images here
// are original or licensed from this repo — see ASSET-LICENSES.md).
type Mode = "swiss" | "obsidian" | "euro" | "nippon" | "heavy" | "glass";

const MODE: Record<TemplateSlug, Mode> = {
  "engineering-testing": "swiss",
  "industrial-equipment": "obsidian",
  trading: "euro",
  "professional-services": "nippon",
  "construction-steel": "heavy",
  "building-materials-precast": "glass",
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

// Industry-accurate imagery per product/service (documented licenses in
// docs/studio/ASSET-LICENSES.md; sources recorded in
// src/data/editorial-media.json and docs/editorial/evidence/).
const P = "/assets/photography";
const ITEM_IMAGES: Record<TemplateSlug, string[]> = {
  "engineering-testing": [`${P}/86382741.jpg`, `${P}/42140609.jpg`, `${P}/calibration-sticker-measurement-tolerance-cover.jpg`],
  "industrial-equipment": [`${P}/51872404.jpg`, "/images/blog/machinery-fat-automated-packing-station-desktop.jpg", `${P}/25685217.jpg`],
  trading: ["/images/blog/coc-mill-sheet-steel-coils-desktop.jpg", "/images/blog/bolted-joint-bridge-structural-steel-desktop.jpg", `${P}/plywood-crate-solid-wood-skids-ispm15-cover.jpg`],
  "construction-steel": ["/images/blog/bolted-joint-bridge-structural-steel-desktop.jpg", `${P}/6730428.jpg`, "/images/hero-factory-audit.png"],
  "building-materials-precast": [`${P}/71696178.jpg`, "/images/precast-inspection.png", "/images/hero-factory-audit.png"],
  "professional-services": [`${P}/154183182.jpg`, `${P}/29746274.jpg`, `${P}/185090384.jpg`],
};
const SERVICE_IMAGES: Record<TemplateSlug, string[]> = {
  "engineering-testing": [`${P}/110834399.jpg`, `${P}/15925055.jpg`, `${P}/49889480.jpg`],
  "industrial-equipment": ["/images/blog/machinery-fat-automated-packing-station-desktop.jpg", `${P}/3521780.jpg`, "/images/blog/seller-invoice-factory-desktop.jpg"],
  trading: ["/images/blog/coc-mill-sheet-port-inspection-desktop.jpg", "/images/blog/seller-invoice-records-desktop.jpg", `${P}/packing-list-weight-container-vgm-cover.jpg`],
  "construction-steel": [`${P}/6730428.jpg`, "/images/blog/coc-mill-sheet-steel-coils-desktop.jpg", `${P}/plywood-crate-solid-wood-skids-ispm15-cover.jpg`],
  "building-materials-precast": [`${P}/71696178.jpg`, "/images/precast-inspection.png", `${P}/plywood-crate-solid-wood-skids-ispm15-cover.jpg`],
  "professional-services": [`${P}/80266869.jpg`, `${P}/154183182.jpg`, `${P}/185090384.jpg`],
};
const HERO_OVERRIDE: Partial<Record<TemplateSlug, string>> = {
  "construction-steel": "/images/blog/bolted-joint-bridge-structural-steel-desktop.jpg",
  "professional-services": `${P}/80266869.jpg`,
};
const POOL_CREDIT =
  "Photography: Wikimedia Commons contributors under CC BY / CC BY-SA / public domain as recorded in src/data/editorial-media.json and docs/editorial/evidence; IAEA; NASA; SourceRating own assets. Full ledger: docs/studio/ASSET-LICENSES.md";

const SECTIONS = ["", "products", "services", "contact"] as const;
type Section = (typeof SECTIONS)[number];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ path: string[] }>;
}): Promise<Metadata> {
  const { path } = await params;
  const tpl = getTemplate(path[0] || "");
  if (!tpl) return generatePageMetadata({ title: "Demo not found", description: "Demo template.", path: "/studio", noIndex: true });
  const section = (path[1] || "") as Section;
  const suffix = section ? ` - ${section[0].toUpperCase()}${section.slice(1)}` : "";
  return generatePageMetadata({
    title: `${tpl.demoCompany.replace(" (demo)", "")} (Demo)${suffix}`,
    description: `${tpl.demoTaglineEn} Illustrative template by SourceRating Studio - fictional company.`,
    path: `/studio/demo/${tpl.slug}${section ? `/${section}` : ""}`,
    ogImage: tpl.image,
    noIndex: true,
  });
}

function Chrome({ tpl, mode, section }: { tpl: StudioTemplate; mode: Mode; section: Section }) {
  const base = `/studio/demo/${tpl.slug}`;
  const nav: [string, string, Section][] = [
    ["Home", base, ""],
    ["Products", `${base}/products`, "products"],
    ["Services", `${base}/services`, "services"],
    ["Contact", `${base}/contact`, "contact"],
  ];
  const links = nav.map(([label, href, key]) => (
    <Link key={key} href={href} aria-current={section === key ? "page" : undefined}>{label}</Link>
  ));
  return (
    <>
      <div className="dc-exit">
        <span><span className="dc-badge">DEMO</span>&nbsp; Fictional company - design sample by SourceRating Studio.</span>
        <Link href="/studio">Exit demo <ArrowUpRight size={13} style={{ display: "inline" }} /></Link>
      </div>
      {mode === "glass" ? (
        <header style={{ position: "relative" }}>
          <div className="mx-pill">
            <Link href={base} className="mx-brand">{tpl.demoCompany.replace(" (demo)", "")}<small>{tpl.industryEn}</small></Link>
            <span style={{ flex: 1 }} />
            <nav className="mx-nav" aria-label="Demo site">{links}</nav>
            <details className="mx-menu" style={{ color: "#16202b" }}>
              <summary>Menu</summary>
              <nav aria-label="Demo site mobile">{links}</nav>
            </details>
          </div>
        </header>
      ) : (
        <header className="mx-head">
          <Link href={base} className="mx-brand">
            {tpl.demoCompany.replace(" (demo)", "")}
            <small>{tpl.industryEn}</small>
          </Link>
          <nav className="mx-nav" aria-label="Demo site">{links}</nav>
          <details className="mx-menu">
            <summary>Menu</summary>
            <nav aria-label="Demo site mobile">{links}</nav>
          </details>
        </header>
      )}
    </>
  );
}

function Foot({ tpl, dark }: { tpl: StudioTemplate; dark?: boolean }) {
  const base = `/studio/demo/${tpl.slug}`;
  return (
    <footer style={dark ? { background: "#05070a", color: "#9db2c3" } : undefined}>
      <div className="mx-foot">
        <p style={{ fontWeight: 800, fontSize: 16 }}>{tpl.demoCompany.replace(" (demo)", "")}</p>
        <p style={{ marginTop: 6 }}>Products · Services · Contact on this demo become your real pages with your material.</p>
        <p style={{ marginTop: 10 }}>
          <Link href={`${base}/products`} style={{ fontWeight: 700 }}>Products</Link> ·{" "}
          <Link href={`${base}/services`} style={{ fontWeight: 700 }}>Services</Link> ·{" "}
          <Link href={`${base}/contact`} style={{ fontWeight: 700 }}>Contact</Link> ·{" "}
          <Link href="/studio" style={{ fontWeight: 700 }}>SourceRating Studio</Link>
        </p>
        <p style={{ marginTop: 12, opacity: 0.75 }}>Demo photography: {POOL_CREDIT}. Layout sample only - not a client website.</p>
      </div>
    </footer>
  );
}

export default async function DemoPage({ params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const tpl = getTemplate(path[0] || "");
  const section = (path[1] || "") as Section;
  if (!tpl || !SECTIONS.includes(section) || path.length > 2) notFound();

  const mode = MODE[tpl.slug];
  const base = `/studio/demo/${tpl.slug}`;
  const company = tpl.demoCompany.replace(" (demo)", "");
  const items = section === "services" ? tpl.demoServices : tpl.demoProducts;
  const specs = SPECS[tpl.slug];
  const heroSrc = HERO_OVERRIDE[tpl.slug] || tpl.image;
  const svcImgFor = (i: number) => SERVICE_IMAGES[tpl.slug][i % SERVICE_IMAGES[tpl.slug].length];
  const imgFor = (i: number) =>
    section === "services" ? svcImgFor(i) : ITEM_IMAGES[tpl.slug][i % ITEM_IMAGES[tpl.slug].length];
  const dark = mode === "obsidian" || mode === "heavy";

  const specTable = (
    <div className="mx-spec" style={{ margin: "26px 0 8px" }}>
      {specs.map(([k, v]) => (
        <div key={k}><span style={{ fontWeight: 700 }}>{k}</span><span style={{ textAlign: "end" }}>{v}</span></div>
      ))}
    </div>
  );

  const listing = (
    <>
      {mode === "swiss" && (
        <div className="mx-grid4 mx-swiss-grid" style={{ marginTop: 22 }}>
          {items.map((item, i) => (
            <article key={item} className="mx-swiss-cell">
              <p className="mx-swiss-num">0{i + 1}</p>
              <h3>{item}</h3>
              <p>Documented scope, specifications and deliverables published here on a real site.</p>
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
              <p>Full specifications and documents published here on a real site.</p>
            </article>
          ))}
        </div>
      )}
      {mode === "euro" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))", gap: 16, marginTop: 22 }}>
          {items.map((item, i) => (
            <article key={item} className="mx-euro-card">
              <Image src={imgFor(i)} alt="" width={640} height={300} loading="lazy" className="mx-thumb" />
              <div className="b">
                <p className="mx-euro-num">0{i + 1}</p>
                <h3>{item}</h3>
                <p>Specifications, options and documents published here on a real site.</p>
              </div>
            </article>
          ))}
        </div>
      )}
      {mode === "nippon" && (
        <div style={{ marginTop: 14 }}>
          {items.map((item, i) => (
            <div key={item} className="mx-nippon-row">
              <Image src={imgFor(i)} alt="" width={208} height={132} loading="lazy" style={{ width: 104, height: 66, objectFit: "cover" }} />
              <div style={{ flex: 1 }}>
                <h3>0{i + 1} / {item}</h3>
                <p>Scope and deliverables documented here on a real site.</p>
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
              <Image src={imgFor(i)} alt="" width={220} height={128} loading="lazy" style={{ width: 110, height: 64, objectFit: "cover" }} />
              <div>
                <h3>{item}</h3>
                <p>Verified capability, specifications and documents published here on a real site.</p>
              </div>
            </article>
          ))}
        </div>
      )}
      {mode === "glass" && (
        <div>
          {items.map((item, i) => (
            <article key={item} className="mx-glass-card">
              <Image src={imgFor(i)} alt="" width={208} height={208} loading="lazy" style={{ width: 104, height: 104, objectFit: "cover", borderRadius: 12 }} />
              <div>
                <p className="mx-kick" style={{ color: "#2563eb" }}>0{i + 1}</p>
                <h3>{item}</h3>
                <p>Specifications and documents published here on a real site.</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );

  return (
    <div className={`ws-page mx mx-${mode}`}>
      <Chrome tpl={tpl} mode={mode} section={section} />

      {section === "" && mode === "swiss" && (
        <>
          <div className="mx-swiss-hero">
            <Image src={heroSrc} alt={tpl.industryEn} width={1600} height={720} priority style={{ width: "100%", height: "min(520px,64vw)", objectFit: "cover" }} />
            <div className="mx-swiss-title">
              <p className="mx-kick" style={{ color: "#ff4d00" }}>{company}</p>
              <h1 className="mx-huge">{tpl.demoTaglineEn}</h1>
            </div>
          </div>
          <div className="mx-wrap">
            <div className="mx-grid4 mx-swiss-grid">
              {tpl.demoProducts.map((p, i) => (
                <article key={p} className="mx-swiss-cell">
                  <p className="mx-swiss-num">0{i + 1}</p><h3>{p}</h3>
                  <p>Published with specifications and documents on a real site.</p>
                </article>
              ))}
            </div>
            <div className="mx-swiss-block">
              <p className="mx-kick">{company} · {tpl.industryEn}</p>
              <h2 style={{ fontSize: 28, fontWeight: 900, textTransform: "uppercase", margin: "8px 0" }}>{tpl.demoServices.join(" · ")}</h2>
              <p style={{ opacity: 0.85, lineHeight: 1.6 }}>{tpl.demoAboutEn}</p>
              <Link href={`${base}/contact`} className="mx-cta" style={{ background: "#ff4d00", color: "#fff" }}>Contact <ArrowRight size={17} /></Link>
            </div>
          </div>
        </>
      )}

      {section === "" && mode === "obsidian" && (
        <div className="mx-wrap">
          <div className="mx-obs-hero">
            <Image src={heroSrc} alt={tpl.industryEn} width={1600} height={700} priority style={{ width: "100%", height: "min(430px,58vw)", objectFit: "cover", borderRadius: 10 }} />
            <div className="mx-obs-title">
              <p className="mx-kick">{tpl.industryEn}</p>
              <h1 className="mx-huge">{tpl.demoTaglineEn}</h1>
            </div>
          </div>
          <div className="mx-hud">
            <p className="mx-kick">{company} · {tpl.industryEn}</p>
            <div className="mx-hud-grid">
              {tpl.demoProducts.map((p, i) => (
                <article key={p} className="mx-hud-cell">
                  <p className="mx-hud-num">0{i + 1}</p><h3>{p}</h3>
                  <p>Specifications and documents published here on a real site.</p>
                </article>
              ))}
            </div>
            <p style={{ color: "#9db2c3", lineHeight: 1.65, marginTop: 16, maxWidth: 640 }}>{tpl.demoAboutEn}</p>
            <Link href={`${base}/products`} className="mx-cta" style={{ background: "#38bdf8", color: "#04121e", borderRadius: 8 }}>Browse products <ArrowRight size={17} /></Link>
          </div>
        </div>
      )}

      {section === "" && mode === "euro" && (
        <>
          <div className="mx-euro-hero">
            <Image src={heroSrc} alt={tpl.industryEn} width={1600} height={700} priority style={{ width: "100%", height: "min(440px,60vw)", objectFit: "cover" }} />
            <div className="mx-euro-title">
              <p className="mx-kick">{tpl.industryEn}</p>
              <h1 className="mx-huge">{tpl.demoTaglineEn}</h1>
              <Link href={`${base}/products`} className="mx-cta" style={{ background: "#d92323", color: "#fff", borderRadius: 4 }}>View products <ArrowRight size={17} /></Link>
            </div>
          </div>
          <div className="mx-wrap">
            <h2 style={{ fontSize: 20, fontWeight: 900, textTransform: "uppercase", margin: "26px 0 4px" }}>
              {tpl.demoServices.length} routes <span style={{ color: "#d92323" }}>■</span>
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))", gap: 16 }}>
              {tpl.demoProducts.map((p, i) => (
                <article key={p} className="mx-euro-card">
                  <Image src={imgFor(i)} alt="" width={640} height={300} loading="lazy" className="mx-thumb" />
                  <div className="b"><p className="mx-euro-num">0{i + 1}</p><h3>{p}</h3><p>Specifications published here on a real site.</p></div>
                </article>
              ))}
            </div>
            <div className="mx-euro-band">
              <div>
                <h3 style={{ fontSize: 19, fontWeight: 900, textTransform: "uppercase" }}>{company}</h3>
                <p style={{ opacity: 0.85, marginTop: 4 }}>{tpl.demoAboutEn}</p>
              </div>
              <Link href={`${base}/contact`} className="mx-cta" style={{ background: "#d92323", color: "#fff", borderRadius: 4, marginTop: 0 }}>Enquire <ArrowRight size={17} /></Link>
            </div>
          </div>
        </>
      )}

      {section === "" && mode === "nippon" && (
        <div className="mx-wrap">
          <div className="mx-nippon-hero">
            <div className="mx-nippon-rule">
              <p className="mx-kick" style={{ color: "#1c5c46" }}>{tpl.industryEn}</p>
              <h1 className="mx-huge">{tpl.demoTaglineEn}</h1>
              <p style={{ fontFamily: "Arial", lineHeight: 1.65, color: "#4c5752" }}>{tpl.demoAboutEn}</p>
              <Link href={`${base}/services`} className="mx-cta" style={{ background: "#1c5c46", color: "#fff", fontFamily: "Arial" }}>Services <ArrowRight size={17} /></Link>
            </div>
            <Image src={heroSrc} alt={tpl.industryEn} width={1100} height={680} priority style={{ width: "100%", height: 340, objectFit: "cover" }} />
          </div>
          <div>
            {tpl.demoServices.map((s, i) => (
              <div key={s} className="mx-nippon-row">
                <Image src={imgFor(i)} alt="" width={208} height={132} loading="lazy" style={{ width: 104, height: 66, objectFit: "cover" }} />
                <div style={{ flex: 1 }}>
                  <h3>0{i + 1} / {s}</h3>
                  <p>Scope and deliverables published here on a real site.</p>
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
            <Image src={heroSrc} alt={tpl.industryEn} width={1600} height={720} priority style={{ width: "100%", height: "min(460px,62vw)", objectFit: "cover", filter: "grayscale(1) contrast(1.08)" }} />
            <div className="mx-heavy-title">
              <h1 className="mx-huge">{tpl.demoTaglineEn.split(",").map((part, i) => (
                <span key={i} style={i > 0 ? { color: "#f5b301" } : undefined}>{part.trim()}{i === 0 && tpl.demoTaglineEn.includes(",") ? <br /> : null}</span>
              ))}</h1>
            </div>
          </div>
          <div className="mx-wrap" style={{ padding: 0 }}>
            <p className="mx-heavy-strip">{tpl.demoServices.join("  |  ").toUpperCase()}</p>
          </div>
          <div style={{ paddingTop: 18 }}>
            {tpl.demoProducts.map((p, i) => (
              <article key={p} className="mx-slab">
                <span className="n">{i + 1}</span>
                <Image src={imgFor(i)} alt="" width={220} height={128} loading="lazy" style={{ width: 110, height: 64, objectFit: "cover" }} />
                <div><h3>{p}</h3><p>Verified capability and documents published here on a real site.</p></div>
              </article>
            ))}
          </div>
          <div className="mx-wrap" style={{ paddingBottom: 34 }}>
            <Link href={`${base}/contact`} className="mx-cta" style={{ background: "#f5b301", color: "#141414" }}>Get a quote <ArrowRight size={17} /></Link>
          </div>
        </>
      )}

      {section === "" && mode === "glass" && (
        <>
          <div className="mx-glass-hero">
            <Image src={heroSrc} alt={tpl.industryEn} width={1600} height={900} priority style={{ width: "100%", height: "min(430px,66vw)", objectFit: "cover" }} />
          </div>
          <div className="mx-sheet">
            <nav className="mx-seg" aria-label="Demo sections">
              <Link href={base} aria-current="page">Overview</Link>
              <Link href={`${base}/products`}>Products</Link>
              <Link href={`${base}/services`}>Services</Link>
            </nav>
            <div style={{ maxWidth: 760, margin: "0 auto" }}>
              <p className="mx-kick" style={{ color: "#2563eb", textAlign: "center" }}>{company}</p>
              <h1 style={{ fontSize: "clamp(26px,5vw,40px)", fontWeight: 800, textAlign: "center", margin: "8px 0" }}>{tpl.demoTaglineEn}</h1>
              <p style={{ textAlign: "center", color: "#5a6b7a", lineHeight: 1.6 }}>{tpl.demoAboutEn}</p>
              <div style={{ marginTop: 18 }}>
                {tpl.demoProducts.map((p, i) => (
                  <article key={p} className="mx-glass-card">
                    <Image src={imgFor(i)} alt="" width={208} height={208} loading="lazy" style={{ width: 104, height: 104, objectFit: "cover", borderRadius: 12 }} />
                    <div>
                      <p className="mx-kick" style={{ color: "#2563eb" }}>0{i + 1}</p>
                      <h3>{p}</h3>
                      <p>Specifications and documents published here on a real site.</p>
                    </div>
                  </article>
                ))}
              </div>
              <Link href="/studio/request" className="mx-glass-cta">Get a free website preview</Link>
            </div>
          </div>
        </>
      )}

      {section === "" && (mode === "obsidian" || mode === "euro" || mode === "heavy" || mode === "glass") && (
        <div className="mx-wrap" style={{ paddingTop: 8, paddingBottom: 40 }}>
          <p className="mx-kick" style={{ color: mode === "obsidian" ? "#38bdf8" : mode === "euro" ? "#d92323" : mode === "heavy" ? "#f5b301" : "#2563eb" }}>Services</p>
          <div style={{ marginTop: 12 }}>
            {tpl.demoServices.map((s, i) => (
              <div key={s} className="mx-listrow">
                <Image src={svcImgFor(i)} alt={s} width={184} height={116} loading="eager" style={{ width: 92, height: 58, objectFit: "cover", flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: 17, fontWeight: 800 }}>{s}</h3>
                  <p style={{ fontSize: 13, opacity: 0.78, lineHeight: 1.55 }}>Scope, deliverables and documents published here on a real site.</p>
                </div>
                <Link href={`${base}/services`} aria-label={s} style={{ fontWeight: 800 }}>→</Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {(section === "products" || section === "services") && (
        <div className={mode === "glass" ? "" : "mx-wrap"} style={mode === "glass" ? { padding: "30px 16px 6px" } : { paddingTop: 30 }}>
          {mode === "glass" && (
            <nav className="mx-seg" aria-label="Demo sections">
              <Link href={base}>Overview</Link>
              <Link href={`${base}/products`} aria-current={section === "products" ? "page" : undefined}>Products</Link>
              <Link href={`${base}/services`} aria-current={section === "services" ? "page" : undefined}>Services</Link>
            </nav>
          )}
          <div style={mode === "glass" ? { maxWidth: 760, margin: "0 auto" } : undefined}>
            <p className="mx-kick" style={{ color: mode === "obsidian" ? "#38bdf8" : mode === "euro" ? "#d92323" : mode === "heavy" ? "#f5b301" : mode === "swiss" ? "#ff4d00" : mode === "glass" ? "#2563eb" : "#1c5c46" }}>{company}</p>
            <h1 style={{ fontSize: "clamp(28px,4.6vw,46px)", fontWeight: 900, textTransform: mode === "nippon" ? "none" : "uppercase", letterSpacing: "-.01em", margin: "8px 0" }}>
              {section === "products" ? "Products" : "Services"}
            </h1>
            <p style={{ opacity: 0.82, lineHeight: 1.65, maxWidth: 640 }}>{tpl.demoAboutEn}</p>
            {listing}
            {mode !== "glass" ? specTable : (
              <div style={{ margin: "18px 0 30px" }}>{specs.map(([k, v]) => (
                <div key={k} className="mx-glass-card" style={{ alignItems: "center" }}>
                  <div style={{ flex: 1 }}><strong>{k}</strong><span style={{ display: "block", color: "#5a6b7a", fontSize: 13, marginTop: 2 }}>{v}</span></div>
                </div>
              ))}</div>
            )}
          </div>
        </div>
      )}

      {section === "contact" && (
        <div className={mode === "glass" ? "" : "mx-wrap"} style={{ padding: "36px 0 48px" }}>
          <div style={mode === "glass" ? { maxWidth: 760, margin: "0 auto", padding: "0 16px" } : undefined}>
            <p className="mx-kick" style={{ color: mode === "obsidian" ? "#38bdf8" : mode === "euro" ? "#d92323" : mode === "heavy" ? "#f5b301" : mode === "swiss" ? "#ff4d00" : mode === "glass" ? "#2563eb" : "#1c5c46" }}>{company}</p>
            <h1 style={{ fontSize: "clamp(28px,4.6vw,46px)", fontWeight: 900, margin: "8px 0" }}>Contact</h1>
            <p style={{ opacity: 0.82, lineHeight: 1.65, maxWidth: 620 }}>
              On a real customer site this page carries the company phone, email and enquiry form. This demo uses no real contact details.
            </p>
            <Link href="/studio/request" className="mx-cta" style={{ background: mode === "heavy" ? "#f5b301" : mode === "euro" ? "#d92323" : mode === "swiss" ? "#ff4d00" : mode === "obsidian" ? "#38bdf8" : mode === "glass" ? "#2563eb" : "#1c5c46", color: mode === "obsidian" || mode === "heavy" ? "#141414" : "#fff", borderRadius: mode === "glass" ? 14 : 6 }}>
              Get a free website preview <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      )}

      <Foot tpl={tpl} dark={dark} />
    </div>
  );
}
