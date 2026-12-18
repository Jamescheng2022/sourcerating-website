import Link from "next/link";
import { CREDITS } from "@/lib/studio/credits";
import { getDict, localeDir, type LocaleCode } from "@/lib/studio/i18n";
import { getGrowth } from "@/lib/studio/growth-i18n";
import { getV2Words } from "@/lib/studio/v2-copy";
import { STUDIO_WHATSAPP, WHATSAPP_LABEL, whatsappHref } from "@/lib/studio/contact-channels";
import { V2ReturnBar } from "./v2/V2Return";
import { siteConfig } from "@/data/site-config";

function Shell({ locale, title, children }: { locale: LocaleCode; title: string; children: React.ReactNode }) {
  const prefix = `/studio/${locale}`;
  return (
    <div className="ws-page" dir={localeDir(locale)} lang={locale} style={{ background: "#f6f5f1", minHeight: "60vh" }}>
      <V2ReturnBar locale={locale} label={getGrowth(locale).v2Back} />
      <div className="ws-nav">
        <Link href={prefix} className="ws-logo">S<span>.</span><span>STUDIO</span></Link>
        <Link href={`${prefix}/request`} className="ws-nav-cta">{getDict(locale).navCta}</Link>
      </div>
      <main className="mx-auto max-w-4xl px-5 py-12">
        <h1 style={{ fontSize: "clamp(28px,4.5vw,42px)", fontWeight: 800, letterSpacing: "-.02em" }}>{title}</h1>
        <div style={{ marginTop: 22, lineHeight: 1.7, color: "#33424e" }}>{children}</div>
      </main>
    </div>
  );
}

// The two bodies are shared by the classic pages (below) and the v2 information views.
export function CreditsBody({ locale }: { locale: LocaleCode }) {
  const t = getDict(locale);
  const changeText = { resize: t.creditsResize, crop: t.creditsCrop, asPublished: t.creditsAsPublished };
  const licenseText = (name: string) =>
    name === "Public domain" ? t.creditsPublicDomain : name.startsWith("© SourceRating") ? t.creditsOwnAsset : name;
  return (
    <>
      <p style={{ maxWidth: 720 }}>{t.creditsIntro}</p>
      <div style={{ overflowX: "auto", marginTop: 24 }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14, background: "#fff" }}>
          <thead>
            <tr>
              {[t.creditsAsset, t.creditsCreator, t.creditsSource, t.creditsLicense, t.creditsChanges].map((h) => (
                <th key={h} style={{ textAlign: "start", padding: "12px 14px", borderBottom: "2px solid #0a1c2e", fontWeight: 800 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {CREDITS.map((c) => (
              <tr key={c.title}>
                <td style={{ padding: "11px 14px", borderBottom: "1px solid #e3e6e0", fontWeight: 600 }}>{c.title}</td>
                <td style={{ padding: "11px 14px", borderBottom: "1px solid #e3e6e0" }}>{c.creator}</td>
                <td style={{ padding: "11px 14px", borderBottom: "1px solid #e3e6e0" }}>
                  <a href={c.sourceUrl} target="_blank" rel="noreferrer" style={{ color: "#17654e", fontWeight: 700, textDecoration: "underline", textUnderlineOffset: 3 }}>Wikimedia Commons</a>
                </td>
                <td style={{ padding: "11px 14px", borderBottom: "1px solid #e3e6e0" }}>
                  <a href={c.licenseUrl} target="_blank" rel="noreferrer" style={{ color: "#17654e", fontWeight: 700, textDecoration: "underline", textUnderlineOffset: 3 }}>{licenseText(c.licenseName)}</a>
                </td>
                <td style={{ padding: "11px 14px", borderBottom: "1px solid #e3e6e0" }}>{changeText[c.changes]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export function CreditsPage({ locale }: { locale: LocaleCode }) {
  return (
    <Shell locale={locale} title={getDict(locale).creditsTitle}>
      <CreditsBody locale={locale} />
    </Shell>
  );
}

export function PrivacyBody({ locale }: { locale: LocaleCode }) {
  const t = getDict(locale);
  const more = getV2Words(locale);
  const email = siteConfig.contact.email;
  const sections: [string, string][] = [
    [t.privCollectH, t.privCollect],
    [t.privUseH, t.privUse],
    [t.privStoreH, t.privStore],
    [more.privLookupH, more.privLookup],
    [t.privEmailH, t.privEmail],
    ["WhatsApp", more.privWa],
    [t.privOwnerH, t.privOwner],
  ];
  return (
    <>
      <p style={{ maxWidth: 720, fontSize: 17 }}>{t.privIntro}</p>
      <section style={{ marginTop: 26 }} data-operator="">
        <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 6, color: "#14202b" }}>{more.privWhoH}</h2>
        {/* The published notice of the site, as it stands in English. */}
        <p style={{ maxWidth: 720 }} lang="en" dir="ltr">{siteConfig.operatorNotice}</p>
      </section>
      {sections.map(([h, body]) => (
        <section key={h} style={{ marginTop: 26 }}>
          <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 6, color: "#14202b" }}>{h}</h2>
          <p style={{ maxWidth: 720 }}>{body}</p>
        </section>
      ))}
      <section style={{ marginTop: 26 }}>
        <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 6, color: "#14202b" }}>{t.privContactH}</h2>
        <p>{t.privContact}<a href={`mailto:${email}`} dir="ltr" style={{ fontWeight: 700, color: "#17654e", textDecoration: "underline", textUnderlineOffset: 3 }}>{email}</a></p>
        {STUDIO_WHATSAPP && (
          <p><a data-whatsapp="" dir="ltr" href={whatsappHref(STUDIO_WHATSAPP)} target="_blank" rel="noreferrer" style={{ fontWeight: 700, color: "#17654e", textDecoration: "underline", textUnderlineOffset: 3 }}>{WHATSAPP_LABEL}</a></p>
        )}
        <p>{t.mailNote}</p>
      </section>
    </>
  );
}

export function PrivacyPage({ locale }: { locale: LocaleCode }) {
  return (
    <Shell locale={locale} title={getDict(locale).privTitle}>
      <PrivacyBody locale={locale} />
    </Shell>
  );
}
