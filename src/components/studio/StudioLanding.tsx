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
import { FEED_ORDER, FEED_PHOTO, STYLE_TAGS, TEMPLATE_STYLES, TOOL_KEY, TOOL_PALETTE, TOOL_READOUT, industryLabel, styleLabel } from "@/lib/studio/catalog";
import { StudioFeed, type FeedCard, type FeedCardKind, type FeedLabels } from "./StudioFeed";
import { StudioPricing } from "./StudioPricing";
import { StudioGrowth } from "./StudioGrowth";
import { getGrowth } from "@/lib/studio/growth-i18n";

// Feed cards, interleaved so neighbouring columns mix templates and shapes.
const KIND_ROTATION: FeedCardKind[][] = [
  ["home", "tool", "mobile", "photo"],
  ["mobile", "home", "photo", "tool"],
  ["photo", "mobile", "tool", "home"],
  ["tool", "photo", "home", "mobile"],
];

function buildCards(locale: LocaleCode, prefix: string): FeedCard[] {
  const t = getDict(locale);
  const ext = getExt(locale);
  // The home and mobile thumbnails are screenshots of the English demo. On any
  // other language they carry a visible tag; the link opens the localized demo.
  const sampleTag = locale === "en" ? undefined : ext.cardEn;
  const byRound: FeedCard[][] = [[], [], [], []];
  FEED_ORDER.forEach((slug, row) => {
    const tpl = STUDIO_TEMPLATES.find((x) => x.slug === slug)!;
    const content = getDemoContent(locale, tpl.slug);
    const base = {
      slug: tpl.slug,
      title: industryLabel(t, tpl.slug),
      company: tpl.demoCompany.replace(" (demo)", ""),
      styles: TEMPLATE_STYLES[tpl.slug],
    };
    const kinds = KIND_ROTATION[row % KIND_ROTATION.length];
    kinds.forEach((kind, round) => {
      const card: FeedCard =
        kind === "home"
          ? { ...base, id: `${tpl.slug}-home`, kind, href: `${prefix}/demo/${tpl.slug}`, img: `/studio-previews/${tpl.slug}-desktop.jpg`, imgW: 960, imgH: 427, sub: content.tagline, badge: t.dHome, sample: sampleTag }
          : kind === "mobile"
            ? { ...base, id: `${tpl.slug}-mobile`, kind, href: `${prefix}/demo/${tpl.slug}`, img: `/studio-previews/${tpl.slug}-mobile.jpg`, imgW: 390, imgH: 550, sub: content.tagline, badge: ext.cardMobile, sample: sampleTag }
            : kind === "photo"
              ? { ...base, id: `${tpl.slug}-photo`, kind, href: `${prefix}/demo/${tpl.slug}/products`, img: FEED_PHOTO[tpl.slug], imgW: 800, imgH: 1000, sub: content.products.join(" · "), badge: t.dProducts }
              : { ...base, id: `${tpl.slug}-tool`, kind, href: `${prefix}/demo/${tpl.slug}/products#tool`, sub: String(ext[TOOL_KEY[tpl.slug]]), readout: TOOL_READOUT[tpl.slug], palette: TOOL_PALETTE[tpl.slug], badge: ext.cardTool };
      byRound[round].push(card);
    });
  });
  return byRound.flat();
}

export function StudioLanding({ locale }: { locale: LocaleCode }) {
  const t = getDict(locale);
  const prefix = `/studio/${locale}`;
  const email = siteConfig.contact.email;
  const ext = getExt(locale);
  const growth = getGrowth(locale);
  const cards = buildCards(locale, prefix);
  const feedLabels: FeedLabels = {
    fStyle: ext.fStyle,
    fIndustry: ext.fIndustry,
    fAll: ext.fAll,
    companyLabel: ext.companyLabel,
    companyPh: ext.companyPh,
    noMatch: ext.noMatch,
    styles: Object.fromEntries(STYLE_TAGS.map((tag) => [tag, styleLabel(ext, tag)])) as FeedLabels["styles"],
    industries: FEED_ORDER.map((slug) => ({ slug, label: industryLabel(t, slug) })),
  };

  // Phone bottom bar: sections, language and enquiry in the thumb zone.
  const barItems: AppBarItem[] = [
    { key: "templates", label: t.navTemplates, href: "#templates", icon: <LayoutGrid size={20} aria-hidden="true" /> },
    { key: "pricing", label: t.navPricing, href: "#pricing", icon: <Tag size={20} aria-hidden="true" /> },
    { key: "lang", label: "", node: <LocaleSwitcher locale={locale} searchLabel={t.langSearch} selectLabel={t.langSelect} variant="bar" /> },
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
            <MobileMenu
              menuLabel={t.dMenu}
              closeLabel={t.dMenu}
              links={[
                { label: t.navTemplates, href: "#templates" },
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
            <a href="#templates" className="st-btn-ghost">{t.heroCta2} <ArrowUpRight size={16} /></a>
          </div>
        </div>
      </section>

      <section id="templates" className="st-section st-feed-sec">
        <div className="st-wrap">
          <h2 className="st-h2">{ext.feedTitle}</h2>
          <p className="st-feed-lead">{growth.feedLead}</p>
          <StudioFeed cards={cards} labels={feedLabels} />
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
          <StudioPricing locale={locale} ext={ext} />
          <p className="st-note">{t.addonsNote}</p>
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
