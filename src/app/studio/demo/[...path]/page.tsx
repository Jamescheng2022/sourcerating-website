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

// Three materially different design families, reused across industries
// (recovered from the Dec-12 website-services design system and adapted).
type Family = "project" | "split" | "catalog";

const FAMILY: Record<TemplateSlug, Family> = {
  "construction-steel": "project",
  "building-materials-precast": "project",
  "engineering-testing": "split",
  "professional-services": "split",
  "industrial-equipment": "catalog",
  trading: "catalog",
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

function Header({ tpl, section }: { tpl: StudioTemplate; section: Section }) {
  const base = `/studio/demo/${tpl.slug}`;
  const nav: [string, string, Section][] = [
    ["Home", base, ""],
    ["Products", `${base}/products`, "products"],
    ["Services", `${base}/services`, "services"],
    ["Contact", `${base}/contact`, "contact"],
  ];
  const links = nav.map(([label, href, key]) => (
    <Link key={key} href={href} aria-current={section === key ? "page" : undefined}>
      {label}
    </Link>
  ));
  return (
    <div style={{ background: tpl.accent, color: "#fff" }}>
      <div className="dc-exit">
        <span><span className="dc-badge">DEMO</span>&nbsp; Fictional company - design sample by SourceRating Studio.</span>
        <Link href="/studio">Exit demo <ArrowUpRight size={13} style={{ display: "inline" }} /></Link>
      </div>
      <header className="dc-head">
        <Link href={base} className="dc-brand">
          {tpl.demoCompany.replace(" (demo)", "")}
          <small>{tpl.industryEn}</small>
        </Link>
        <nav className="dc-nav" aria-label="Demo site">{links}</nav>
        <details className="dc-menu">
          <summary>Menu</summary>
          <nav aria-label="Demo site mobile">{links}</nav>
        </details>
      </header>
    </div>
  );
}

function Footer({ tpl }: { tpl: StudioTemplate }) {
  const base = `/studio/demo/${tpl.slug}`;
  return (
    <footer style={{ background: "#101613", color: "#cfd8d2" }}>
      <div className="dc-wrap dc-foot">
        <p style={{ fontWeight: 800, color: "#fff" }}>{tpl.demoCompany.replace(" (demo)", "")}</p>
        <p>Products · Services · Contact on this demo become your real pages with your material.</p>
        <p style={{ marginTop: 10 }}>
          <Link href={`${base}/products`} style={{ color: "#fff", fontWeight: 700 }}>Products</Link> ·{" "}
          <Link href={`${base}/services`} style={{ color: "#fff", fontWeight: 700 }}>Services</Link> ·{" "}
          <Link href={`${base}/contact`} style={{ color: "#fff", fontWeight: 700 }}>Contact</Link> ·{" "}
          <Link href="/studio" style={{ color: "#fff", fontWeight: 700 }}>SourceRating Studio</Link>
        </p>
        <p style={{ marginTop: 12, opacity: 0.75 }}>Demo photography: {tpl.imageCredit}. Layout sample only - not a client website.</p>
      </div>
    </footer>
  );
}

export default async function DemoPage({ params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const tpl = getTemplate(path[0] || "");
  const section = (path[1] || "") as Section;
  if (!tpl || !SECTIONS.includes(section) || path.length > 2) notFound();

  const family = FAMILY[tpl.slug];
  const base = `/studio/demo/${tpl.slug}`;
  const company = tpl.demoCompany.replace(" (demo)", "");
  const items = section === "services" ? tpl.demoServices : tpl.demoProducts;
  const specs = SPECS[tpl.slug];

  return (
    <div className="ws-page" style={{ background: "#fff", color: "#14181a", fontFamily: "Arial, Helvetica, sans-serif" }}>
      <Header tpl={tpl} section={section} />

      {section === "" && family === "project" && (
        <>
          <div className="dc-hero-project">
            <Image src={tpl.image} alt={tpl.industryEn} width={1600} height={760} priority style={{ width: "100%", height: "min(560px,72vw)", objectFit: "cover" }} />
            <div className="dc-hero-card" style={{ background: tpl.accent }}>
              <p className="dc-kicker" style={{ color: "#ffd75e" }}>{tpl.industryEn}</p>
              <h1>{tpl.demoTaglineEn}</h1>
              <p style={{ lineHeight: 1.6, opacity: 0.92 }}>{tpl.demoAboutEn}</p>
              <Link href={`${base}/products`} className="dc-cta" style={{ background: "#fff", color: tpl.accent }}>
                View products <ArrowRight size={17} />
              </Link>
            </div>
          </div>
          <div className="dc-wrap">
            <div className="dc-grid c2">
              {[
                ["Products", tpl.demoProducts.join(" · "), "products"],
                ["Services", tpl.demoServices.join(" · "), "services"],
              ].map(([title, body, key]) => (
                <Link key={key} href={`${base}/${key}`} className="dc-card" style={{ display: "block", padding: 22 }}>
                  <h3 style={{ fontSize: 20, fontWeight: 800 }}>{title}</h3>
                  <p style={{ color: "#5a655f", lineHeight: 1.6, marginTop: 8 }}>{body}</p>
                  <span style={{ display: "inline-flex", gap: 6, alignItems: "center", marginTop: 14, fontWeight: 800, color: tpl.accent }}>
                    Open <ArrowRight size={16} />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </>
      )}

      {section === "" && family === "split" && (
        <div className="dc-wrap">
          <div className="dc-split">
            <div>
              <p className="dc-kicker" style={{ color: tpl.accent }}>{tpl.industryEn}</p>
              <h1>{tpl.demoTaglineEn}</h1>
              <p style={{ lineHeight: 1.65, color: "#4c5752", maxWidth: 520 }}>{tpl.demoAboutEn}</p>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <Link href={`${base}/services`} className="dc-cta" style={{ background: tpl.accent, color: "#fff" }}>
                  Our services <ArrowRight size={17} />
                </Link>
                <Link href={`${base}/contact`} className="dc-cta" style={{ border: `2px solid ${tpl.accent}`, color: tpl.accent }}>
                  Contact
                </Link>
              </div>
            </div>
            <Image src={tpl.image} alt={tpl.industryEn} width={960} height={620} priority style={{ width: "100%", height: 380, objectFit: "cover", borderRadius: 6 }} />
          </div>
          <table className="dc-spec" style={{ marginBottom: 44 }}>
            <tbody>
              {specs.map(([k, v]) => (
                <tr key={k}><th style={{ width: "38%" }}>{k}</th><td>{v}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {section === "" && family === "catalog" && (
        <div className="dc-wrap">
          <div className="dc-catalog-hero">
            <p className="dc-kicker" style={{ color: tpl.accent }}>{tpl.industryEn}</p>
            <h1>{tpl.demoTaglineEn}</h1>
            <p style={{ lineHeight: 1.65, color: "#4c5752" }}>{tpl.demoAboutEn}</p>
            <Link href={`${base}/products`} className="dc-cta" style={{ background: tpl.accent, color: "#fff" }}>
              Browse products <ArrowRight size={17} />
            </Link>
          </div>
          <div className="dc-grid c3">
            {tpl.demoProducts.map((p) => (
              <article key={p} className="dc-card">
                <Image src={tpl.image} alt="" width={640} height={280} loading="lazy" style={{ width: "100%", height: 180, objectFit: "cover" }} />
                <div className="dc-card-body">
                  <h3>{p}</h3>
                  <p>Full specifications, options and documents are published here on a real site.</p>
                  <div className="dc-chips"><span>Spec sheet</span><span>RFQ</span></div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {(section === "products" || section === "services") && (
        <div className="dc-wrap">
          <div style={{ padding: "36px 0 6px" }}>
            <p className="dc-kicker" style={{ color: tpl.accent }}>{company}</p>
            <h1 style={{ fontSize: "clamp(28px,4.5vw,44px)", fontWeight: 800, letterSpacing: "-.02em", marginTop: 8 }}>
              {section === "products" ? "Products" : "Services"}
            </h1>
            <p style={{ color: "#5a655f", lineHeight: 1.65, maxWidth: 640, marginTop: 10 }}>{tpl.demoAboutEn}</p>
          </div>
          <div className={`dc-grid ${family === "catalog" ? "c3" : "c2"}`}>
            {items.map((item, i) => (
              <article key={item} className="dc-card">
                <Image src={tpl.image} alt="" width={640} height={280} loading="lazy" style={{ width: "100%", height: 180, objectFit: "cover" }} />
                <div className="dc-card-body">
                  <p className="dc-kicker" style={{ color: tpl.accent }}>0{i + 1}</p>
                  <h3>{item}</h3>
                  <p>Demo entry - replaced with your real {section === "products" ? "product, specifications and documents" : "service, scope and deliverables"}.</p>
                  <div className="dc-chips">
                    <span>{specs[i % specs.length][1]}</span>
                    <span>Enquire</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <table className="dc-spec" style={{ marginBottom: 48 }}>
            <tbody>
              {specs.map(([k, v]) => (
                <tr key={k}><th style={{ width: "38%" }}>{k}</th><td>{v}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {section === "contact" && (
        <div className="dc-wrap" style={{ padding: "40px 20px 56px" }}>
          <p className="dc-kicker" style={{ color: tpl.accent }}>{company}</p>
          <h1 style={{ fontSize: "clamp(28px,4.5vw,44px)", fontWeight: 800, marginTop: 8 }}>Contact</h1>
          <p style={{ color: "#5a655f", lineHeight: 1.65, maxWidth: 620, marginTop: 12 }}>
            On a real customer site this page carries the company phone, email and enquiry form. This demo uses no real contact details.
          </p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 22 }}>
            <Link href="/studio/request" className="dc-cta" style={{ background: tpl.accent, color: "#fff" }}>
              Get a free website preview <ArrowRight size={17} />
            </Link>
            <Link href={base} className="dc-cta" style={{ border: `2px solid ${tpl.accent}`, color: tpl.accent }}>
              Back to demo home
            </Link>
          </div>
        </div>
      )}

      <Footer tpl={tpl} />
    </div>
  );
}
