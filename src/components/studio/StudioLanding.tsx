import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { STUDIO_TEMPLATES } from "@/lib/studio/core";
import { getDict, localeDir, type LocaleCode } from "@/lib/studio/i18n";
import { LocaleSwitcher } from "./LocaleSwitcher";
import { getDemoContent } from "@/lib/studio/demo-i18n";
import { MobileMenu } from "./MobileMenu";
import { siteConfig } from "@/data/site-config";

const INDUSTRIES = [
  { key: "indContracting" as const, img: "/assets/photography/80266869.jpg", alt: "Engineers reviewing drawings", slug: "construction-steel" },
  { key: "indTrade" as const, img: "/images/blog/seller-invoice-port-desktop.jpg", alt: "Container port", slug: "trading" },
  { key: "indManufacturing" as const, img: "/images/blog/seller-invoice-factory-desktop.jpg", alt: "Factory production line", slug: "industrial-equipment" },
  { key: "indAdvisory" as const, img: "/assets/photography/29746274.jpg", alt: "Advisory paperwork review", slug: "professional-services" },
];

export function StudioLanding({ locale }: { locale: LocaleCode }) {
  const t = getDict(locale);
  const prefix = `/studio/${locale}`;
  const email = siteConfig.contact.email;

  return (
    <div className="ws-page st" dir={localeDir(locale)} lang={locale}>
      <header className="st-nav">
        <div className="st-nav-in">
          <Link href={prefix} className="st-logo" aria-label="SourceRating Studio">
            <span className="st-logo-mark">S.</span>
            <span className="st-logo-word">SourceRating <span>Studio</span></span>
          </Link>
          <nav className="st-nav-links" aria-label="Studio">
            <a href="#templates">{t.navTemplates}</a>
            <a href="#work">{t.navWork}</a>
            <a href="#included">{t.navIncluded}</a>
            <a href="#pricing">{t.navPricing}</a>
            <Link href={`${prefix}/request`}>{t.navBrief}</Link>
          </nav>
          <div className="flex items-center gap-2">
            <LocaleSwitcher locale={locale} searchLabel={t.langSearch} selectLabel={t.langSelect} />
            <Link href={`${prefix}/request`} className="st-nav-cta">{t.navCta} <ArrowUpRight size={15} /></Link>
            <MobileMenu
              menuLabel={t.dMenu}
              closeLabel={t.dMenu}
              links={[
                { label: t.navTemplates, href: "#templates" },
                { label: t.navWork, href: "#work" },
                { label: t.navIncluded, href: "#included" },
                { label: t.navPricing, href: "#pricing" },
                { label: t.navBrief, href: `${prefix}/request` },
                { label: t.navPrivacy, href: `${prefix}/privacy` },
                { label: t.creditsLink, href: `${prefix}/credits` },
              ]}
            />
          </div>
        </div>
      </header>

      <section className="st-hero">
        <Image src="/images/blog/bolted-joint-bridge-structural-steel-desktop.jpg" alt="" width={1800} height={1000} priority className="st-hero-img" />
        <div className="st-hero-shade" />
        <div className="st-hero-in">
          <p className="st-kicker st-hero-kick">{t.heroKicker}</p>
          <h1>{t.heroTitleA}<br />{t.heroTitleB}</h1>
          <p className="st-hero-sub">{t.heroSub}</p>
          <div className="st-hero-actions">
            <Link href={`${prefix}/request`} className="st-btn-gold">{t.heroCta1} <ArrowRight size={18} /></Link>
            <a href="#work" className="st-btn-ghost">{t.heroCta2} <ArrowUpRight size={16} /></a>
          </div>
          <dl className="st-facts">
            <div><dt>{t.fact1k}</dt><dd>{t.fact1v}</dd></div>
            <div><dt>{t.fact2k}</dt><dd>{t.fact2v}</dd></div>
            <div><dt>{t.fact3k}</dt><dd>{t.fact3v}</dd></div>
          </dl>
        </div>
      </section>

      <section className="st-section">
        <div className="st-wrap">
          <p className="st-kicker">{t.indKicker}</p>
          <h2 className="st-h2">{t.indTitle}</h2>
          <div className="st-ind-grid">
            {INDUSTRIES.map((ind) => (
              <Link key={ind.key} href={`${prefix}/demo/${ind.slug}`} className="st-ind-card">
                <Image src={ind.img} alt={t[ind.key]} width={700} height={933} loading="eager" className="st-ind-img" />
                <span className="st-ind-cap">{t[ind.key]}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section id="work" className="st-section st-beige">
        <div className="st-wrap">
          <p className="st-kicker">{t.caseKicker}</p>
          <h2 className="st-h2">{t.caseTitle}</h2>
          <div className="st-cases">
            <article className="st-case">
              <a href="https://an-thai.com/" target="_blank" rel="noreferrer" aria-label={t.anthaiLink}>
                <Image src="/studio-cases/anthai-desktop.jpg" alt="An-Thai Engineering website screenshot" width={1200} height={750} loading="eager" style={{ width: "100%", height: "auto", display: "block" }} />
              </a>
              <div className="st-case-body">
                <span className="st-badge">{t.anthaiBadge}</span>
                <h3>An-Thai Engineering</h3>
                <p>{t.anthaiBody}</p>
                <a className="st-case-link" href="https://an-thai.com/" target="_blank" rel="noreferrer">{t.anthaiLink} <ArrowUpRight size={16} /></a>
              </div>
            </article>
            <article className="st-case">
              <a href="https://preview.newmeda-net-preview.pages.dev/" target="_blank" rel="noreferrer" aria-label={t.newmedaLink}>
                <Image src="/studio-cases/newmeda-desktop.jpg" alt="NEWMEDA Materials website screenshot" width={1200} height={750} loading="eager" style={{ width: "100%", height: "auto", display: "block" }} />
              </a>
              <div className="st-case-body">
                <span className="st-badge">{t.newmedaBadge}</span>
                <h3>NEWMEDA Materials Co., Limited</h3>
                <p>{t.newmedaBody}</p>
                <a className="st-case-link" href="https://preview.newmeda-net-preview.pages.dev/" target="_blank" rel="noreferrer">{t.newmedaLink} <ArrowUpRight size={16} /></a>
              </div>
            </article>
          </div>
          <p style={{ marginTop: 18 }}>
            <a href="https://an-thai.com/" target="_blank" rel="noreferrer" style={{ fontWeight: 700, color: "#17654e", textDecoration: "underline", textUnderlineOffset: 4 }}>{t.videoExample} <ArrowUpRight size={15} style={{ display: "inline" }} /></a>
          </p>
        </div>
      </section>

      <section id="templates" className="st-section st-beige" style={{ paddingTop: 0 }}>
        <div className="st-wrap">
          <p className="st-kicker">{t.galKicker}</p>
          <h2 className="st-h2">{t.galTitle}</h2>
          <p className="st-lead">{t.galSub}</p>
          <div className="st-gal-grid">
            {[...STUDIO_TEMPLATES].sort((a, b) => {
              const order: Record<string, number> = { "engineering-testing": 0, "industrial-equipment": 1, trading: 2, "professional-services": 3, "construction-steel": 4, "building-materials-precast": 5 };
              return (order[a.slug] ?? 9) - (order[b.slug] ?? 9);
            }).map((tpl) => (
              <article key={tpl.slug} className="st-gal-card">
                <Link href={`${prefix}/demo/${tpl.slug}`} className="ws-shot" aria-label={`${tpl.demoCompany} - ${t.openDemo}`}>
                  <Image src={`/studio-previews/${tpl.slug}-desktop.jpg`} alt={`${tpl.demoCompany} desktop preview`} width={960} height={640} loading="eager" className="ws-shot-main" />
                  <Image src={`/studio-previews/${tpl.slug}-mobile.jpg`} alt="" width={390} height={1100} loading="eager" className="ws-shot-mobile" />
                </Link>
                <div className="st-gal-meta">
                  <div>
                    <p>{getDemoContent(locale, tpl.slug).tagline}</p>
                    <h3>{tpl.slug === "engineering-testing" ? t.indEngineering : tpl.slug === "industrial-equipment" ? t.indEquipment : tpl.slug === "trading" ? t.indTrading : tpl.slug === "construction-steel" ? t.indConstruction : tpl.slug === "building-materials-precast" ? t.indPrecast : t.indAdvisory}</h3>
                  </div>
                  <Link href={`${prefix}/request?template=${tpl.slug}`} className="st-choose">{t.choose} <ArrowRight size={15} /></Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="included" className="st-section">
        <div className="st-wrap">
          <p className="st-kicker">{t.incKicker}</p>
          <h2 className="st-h2">{t.incTitle}</h2>
          <div className="st-inc-grid">
            {[
              [t.inc1t, t.inc1b],
              [t.inc2t, t.inc2b],
              [t.inc3t, t.inc3b],
            ].map(([title, body]) => (
              <article key={title} className="st-inc-card">
                <span className="st-inc-check"><Check size={18} /></span>
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            ))}
          </div>

          <p className="st-kicker" style={{ marginTop: 44 }}>{t.stepsKicker}</p>
          <h2 className="st-h2" style={{ marginBottom: 22 }}>{t.stepsTitle}</h2>
          <ol className="st-timeline">
            {[
              [t.step1t, t.step1b],
              [t.step2t, t.step2b],
              [t.step3t, t.step3b],
              [t.step4t, t.step4b],
            ].map(([title, body], i) => (
              <li key={title} className="st-step">
                <span className="st-step-num">{i + 1}</span>
                <h3>{title}</h3>
                <p>{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="pricing" className="st-section st-beige">
        <div className="st-wrap">
          <p className="st-kicker">{t.priceKicker}</p>
          <h2 className="st-h2">{t.priceTitle}</h2>
          <div className="st-price-grid">
            <article className="st-price-card">
              <h3>{t.price1t}</h3>
              <p>{t.price1b}</p>
              <Link href={`${prefix}/request`} className="st-btn-navy">{t.price1cta} <ArrowRight size={17} /></Link>
            </article>
            <article className="st-price-card">
              <h3>{t.price2t}</h3>
              <p>{t.price2b}</p>
              <Link href={`${prefix}/request`} className="st-btn-navy">{t.price2cta} <ArrowRight size={17} /></Link>
            </article>
          </div>
          <p className="st-note">{t.priceNote}</p>
          <p className="st-note">{t.addonsNote}</p>
        </div>
      </section>

      <section id="contact" className="st-final">
        <div className="st-final-photo">
          <Image src="/assets/photography/29746274.jpg" alt="" width={1100} height={700} loading="eager" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
        <div className="st-final-in">
          <p className="st-kicker" style={{ color: "#c39a5b" }}>{t.finalKicker}</p>
          <h2>{t.finalTitle}</h2>
          <p>{t.finalBody}</p>
          <div className="st-hero-actions">
            <Link href={`${prefix}/request`} className="st-btn-gold">{t.finalCta} <ArrowRight size={18} /></Link>
            <a href={`mailto:${email}`} className="st-btn-ghost" dir="ltr">{email}</a>
          </div>
        </div>
      </section>

      <footer className="st-footer">
        <div className="st-wrap st-foot-in">
          <div>
            <p className="st-foot-brand"><span className="st-logo-mark">S.</span> SourceRating Studio</p>
            <p>{t.footerNote}</p>
          </div>
          <nav aria-label="Studio footer">
            <a href="#templates">{t.navTemplates}</a>
            <a href="#work">{t.navWork}</a>
            <a href="#included">{t.navIncluded}</a>
            <a href="#pricing">{t.navPricing}</a>
            <Link href={`${prefix}/request`}>{t.navBrief}</Link>
            <Link href={`${prefix}/privacy`}>{t.navPrivacy}</Link>
            <Link href={`${prefix}/credits`}>{t.creditsLink}</Link>
            <Link href="/">SourceRating</Link>
          </nav>
          <p className="st-foot-credit">
            <span dir="ltr">{email}</span> ·{" "}
            <Link href={`${prefix}/credits`} style={{ color: "#c39a5b", fontWeight: 700 }}>{t.creditsLink}</Link>
          </p>
        </div>
      </footer>
    </div>
  );
}
