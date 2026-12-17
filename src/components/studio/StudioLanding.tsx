import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, LayoutGrid, Mail, Tag } from "lucide-react";
import { STUDIO_TEMPLATES } from "@/lib/studio/core";
import { getDict, localeDir, type LocaleCode } from "@/lib/studio/i18n";
import { LocaleSwitcher } from "./LocaleSwitcher";
import { getDemoContent } from "@/lib/studio/demo-i18n";
import { MobileMenu } from "./MobileMenu";
import { AppBar, type AppBarItem } from "./AppBar";
import { siteConfig } from "@/data/site-config";
import { getExt } from "@/lib/studio/ext-i18n";
import { FEED_ORDER, STYLE_TAGS, TEMPLATE_STYLES, industryLabel, styleLabel } from "@/lib/studio/catalog";
import { StudioFeed, type FeedCard, type FeedLabels } from "./StudioFeed";
import { StudioPricing } from "./StudioPricing";
import { StudioGrowth } from "./StudioGrowth";
import { getGrowth } from "@/lib/studio/growth-i18n";

// One card per template. The screenshots are of the English demo; on any other
// language the card carries a visible tag, and the link opens the localized demo.
function buildCards(locale: LocaleCode, prefix: string): FeedCard[] {
  const t = getDict(locale);
  const ext = getExt(locale);
  const sampleTag = locale === "en" ? undefined : ext.cardEn;
  return FEED_ORDER.map((slug) => {
    const tpl = STUDIO_TEMPLATES.find((x) => x.slug === slug)!;
    return {
      id: tpl.slug,
      slug: tpl.slug,
      href: `${prefix}/demo/${tpl.slug}`,
      imgDesktop: `/studio-previews/${tpl.slug}-desktop.jpg`,
      imgMobile: `/studio-previews/${tpl.slug}-mobile.jpg`,
      title: industryLabel(t, tpl.slug),
      sub: getDemoContent(locale, tpl.slug).tagline,
      company: tpl.demoCompany.replace(" (demo)", ""),
      styles: TEMPLATE_STYLES[tpl.slug],
      sample: sampleTag,
    };
  });
}

export function StudioLanding({ locale }: { locale: LocaleCode }) {
  const t = getDict(locale);
  const prefix = `/studio/${locale}`;
  const email = siteConfig.contact.email;
  const ext = getExt(locale);
  const growth = getGrowth(locale);
  const cards = buildCards(locale, prefix);
  const feedLabels: FeedLabels = {
    deck: ext.feedTitle,
    companyLabel: ext.companyLabel,
    companyPh: ext.companyPh,
    open: growth.swOpen,
    styles: Object.fromEntries(STYLE_TAGS.map((tag) => [tag, styleLabel(ext, tag)])) as FeedLabels["styles"],
  };
  // Everything that is not a first-screen decision lives behind the menu or in a drawer.
  const menuLinks = [
    { label: t.navTemplates, href: "#templates" },
    { label: t.navPricing, href: "#pricing" },
    { label: t.navIncluded, href: "#included" },
    { label: growth.termsT, href: "#platform-more" },
    { label: t.navBrief, href: `${prefix}/request` },
    { label: t.navPrivacy, href: `${prefix}/privacy` },
    { label: t.creditsLink, href: `${prefix}/credits` },
  ];

  // Phone bottom bar: sections, language and enquiry in the thumb zone.
  const barItems: AppBarItem[] = [
    { key: "templates", label: t.navTemplates, href: "#templates", icon: <LayoutGrid size={20} aria-hidden="true" /> },
    { key: "pricing", label: t.navPricing, href: "#pricing", icon: <Tag size={20} aria-hidden="true" /> },
    { key: "lang", label: "", node: <LocaleSwitcher locale={locale} searchLabel={t.langSearch} selectLabel={t.langSelect} variant="bar" /> },
    { key: "menu", label: "", node: <MobileMenu menuLabel={t.dMenu} closeLabel={t.dMenu} links={menuLinks} variant="bar" /> },
    { key: "enquire", label: t.dEnquire, href: `${prefix}/request`, icon: <Mail size={20} aria-hidden="true" />, primary: true },
  ];

  return (
    <div className="ws-page st has-ab" dir={localeDir(locale)} lang={locale}>
      <header className="st-nav">
        <div className="st-nav-in">
          <Link href={prefix} className="st-logo" aria-label="SourceRating Studio">
            <span className="st-logo-mark">S.</span>
            <span className="st-logo-word">SourceRating <span>Studio</span></span>
          </Link>
          <nav className="st-nav-links" aria-label={ext.aMain}>
            <a href="#templates">{t.navTemplates}</a>
            <a href="#included">{t.navIncluded}</a>
            <a href="#pricing">{t.navPricing}</a>
            <Link href={`${prefix}/request`}>{t.navBrief}</Link>
          </nav>
          <div className="flex items-center gap-2">
            <LocaleSwitcher locale={locale} searchLabel={t.langSearch} selectLabel={t.langSelect} />
            <Link href={`${prefix}/request`} className="st-nav-cta">{t.navCta} <ArrowUpRight size={15} /></Link>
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
            <a href="#templates" className="st-btn-ghost">{t.heroCta2} <ArrowUpRight size={16} /></a>
          </div>
        </div>
      </section>

      <section id="templates" className="st-section st-feed-sec">
        <div className="st-wrap">
          <h2 className="st-h2">{ext.feedTitle}</h2>
          <StudioFeed cards={cards} labels={feedLabels} />
          <p className="st-feed-lead">{growth.feedLead}</p>
        </div>
      </section>

      <section id="platform" className="st-section">
        <div className="st-wrap">
          <StudioGrowth g={growth} />
        </div>
      </section>

      <section id="pricing" className="st-section st-beige">
        <div className="st-wrap">
          <h2 className="st-h2">{t.priceTitle}</h2>
          <StudioPricing locale={locale} ext={ext} includedLabel={t.navIncluded} addonsNote={t.addonsNote} closeLabel={growth.swClose} />
        </div>
      </section>

      <section className="st-section">
        <div className="st-wrap">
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

      <section id="contact" className="st-final">
        <div className="st-final-photo">
          <Image src="/images/blog/seller-invoice-factory-desktop.jpg" alt="" width={1100} height={700} loading="eager" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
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
          <nav aria-label={ext.aFooter}>
            <a href="#templates">{t.navTemplates}</a>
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
      <AppBar items={barItems} label={ext.aSections} />
    </div>
  );
}
