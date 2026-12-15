import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Clapperboard, Mail, ShieldCheck, Smartphone } from "lucide-react";
import { STUDIO_TEMPLATES } from "@/lib/studio/core";
import { generatePageMetadata } from "@/lib/metadata";

export const metadata: Metadata = generatePageMetadata({
  title: "SourceRating Studio - Free website preview for B2B companies",
  description:
    "Send your company profile, logo and photos. Get a free, private website preview built from your own material - no login, no upfront payment.",
  path: "/studio",
  keywords: ["B2B website preview", "factory website", "industrial company website", "website for manufacturers"],
});

const copy = {
  en: {
    eyebrow: "SourceRating Studio",
    h1: "Your company, on a screen buyers trust.",
    sub: "Send your profile, logo and photos. We build a free private preview from your own material.",
    cta: "Get a free website preview",
    cta2: "See examples",
    galleryTitle: "Tap a demo. It opens like a real site.",
    galleryNote: "Demo companies are fictional - layout samples only, clearly labelled.",
    howTitle: "Three steps",
    steps: [
      ["1", "Send your material", "Email or form: company name, logo, profile or PDF, photos, products, services, contacts, language. Never passwords."],
      ["2", "Private preview", "We return a private link (14 days, noindex) built only from facts you supplied."],
      ["3", "Approve, then go live", "You approve every claim first. Nothing is published without your sign-off."],
    ],
    sendTitle: "What to send",
    sendItems: ["Company name", "Logo", "Company profile or PDF", "Photos (factory, products, team)", "Products & services list", "Contact details", "Preferred language: EN / ES now"],
    caseTitle: "Actual work",
    caseBody: "An-Thai Engineering - our sister company's live site: engineering testing, steel and industrial procurement.",
    caseLink: "Visit an-thai.com",
    caseLabel: "Actual site - live",
    videoTitle: "Video add-on",
    videoBody: "Product and factory films start with a script and storyboard preview. You approve the storyboard and a fixed quote before any rendering starts - no surprise costs.",
    videoFrames: ["Storyboard 1 - opening", "Storyboard 2 - process", "Storyboard 3 - contact"],
    langNote: "English and Spanish now. Thai, Chinese and Arabic planned.",
    creditNote: "Demo photos: IAEA (CC BY 2.0) - Shixart1985 (CC BY 2.0) - AgainErick, Arosset, Watty62 (CC BY-SA 4.0) - SourceRating own asset. Full ledger in docs/studio/ASSET-LICENSES.md.",
    mailboxNote: "Email intake mailbox is being provisioned. Until then, use the request form - it reaches the same queue.",
  },
  es: {
    eyebrow: "SourceRating Studio",
    h1: "Su empresa, en una pantalla en la que los compradores confían.",
    sub: "Envíe su perfil, logotipo y fotos. Creamos una vista previa privada y gratuita solo con su material.",
    cta: "Obtener una vista previa gratuita",
    cta2: "Ver ejemplos",
    galleryTitle: "Toque una demo. Se abre como un sitio real.",
    galleryNote: "Las empresas de demostración son ficticias: solo muestras de diseño, claramente identificadas.",
    howTitle: "Tres pasos",
    steps: [
      ["1", "Envíe su material", "Correo o formulario: nombre, logotipo, perfil o PDF, fotos, productos, servicios, contactos, idioma. Nunca contraseñas."],
      ["2", "Vista previa privada", "Recibe un enlace privado (14 días, sin indexación) creado solo con los datos que usted envió."],
      ["3", "Apruebe y publique", "Usted aprueba cada afirmación antes. Nada se publica sin su aprobación."],
    ],
    sendTitle: "Qué enviar",
    sendItems: ["Nombre de la empresa", "Logotipo", "Perfil o PDF de la empresa", "Fotos (fábrica, productos, equipo)", "Lista de productos y servicios", "Datos de contacto", "Idioma preferido: EN / ES ahora"],
    caseTitle: "Trabajo real",
    caseBody: "An-Thai Engineering: el sitio en vivo de nuestra empresa hermana: ensayos de ingeniería, acero y compras industriales.",
    caseLink: "Visitar an-thai.com",
    caseLabel: "Sitio real - en vivo",
    videoTitle: "Video adicional",
    videoBody: "Los videos de productos y fábricas comienzan con un guion y una vista previa del guion gráfico. Usted aprueba el guion gráfico y un presupuesto fijo antes de producir nada.",
    videoFrames: ["Guion gráfico 1 - apertura", "Guion gráfico 2 - proceso", "Guion gráfico 3 - contacto"],
    langNote: "Inglés y español ahora. Tailandés, chino y árabe en planificación.",
    creditNote: "Fotos de demostración: IAEA (CC BY 2.0) - Shixart1985 (CC BY 2.0) - AgainErick, Arosset, Watty62 (CC BY-SA 4.0) - activo propio de SourceRating.",
    mailboxNote: "El buzón de correo está en aprovisionamiento. Hasta entonces use el formulario: llega a la misma cola.",
  },
} as const;

export default async function StudioPage({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>;
}) {
  const params = await searchParams;
  const lang = params.lang === "es" ? "es" : "en";
  const t = copy[lang];

  return (
    <div className="bg-white text-gray-950">
      <section className="relative overflow-hidden bg-[#0c1f1a] text-white">
        <div className="absolute inset-0 opacity-40">
          <Image src="/images/hero-factory-audit.png" alt="" fill className="object-cover" priority sizes="100vw" />
        </div>
        <div className="relative mx-auto max-w-6xl px-5 pb-16 pt-20 sm:px-8 sm:pb-24 sm:pt-28">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-300">{t.eyebrow}</p>
          <h1 className="mt-4 max-w-2xl text-4xl font-black leading-[1.05] sm:text-6xl">{t.h1}</h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/85">{t.sub}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/studio/request" className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-base font-bold text-[#0c1f1a] hover:bg-emerald-100">
              {t.cta} <ArrowRight className="h-5 w-5" />
            </Link>
            <a href="#gallery" className="inline-flex items-center gap-2 rounded-full border border-white/40 px-6 py-3.5 text-base font-semibold hover:bg-white/10">
              {t.cta2}
            </a>
          </div>
          <p className="mt-5 flex max-w-xl items-start gap-2 text-sm text-white/70">
            <Mail className="mt-0.5 h-4 w-4 shrink-0" /> {t.mailboxNote}
          </p>
          <p className="mt-3 text-sm text-white/60">
            EN · <Link href="/studio?lang=es" className="underline underline-offset-4">ES</Link> · TH / ZH / AR ({lang === "es" ? "planificado" : "planned"})
          </p>
        </div>
      </section>

      <section id="gallery" className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-20">
        <h2 className="text-3xl font-black sm:text-4xl">{t.galleryTitle}</h2>
        <p className="mt-2 text-gray-600">{t.galleryNote}</p>
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {STUDIO_TEMPLATES.map((tpl) => (
            <Link
              key={tpl.slug}
              href={`/studio/demo/${tpl.slug}`}
              className="group overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <Image src={tpl.image} alt={tpl.industryEn} fill className="object-cover transition duration-500 group-hover:scale-105" sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" />
                <span className="absolute left-3 top-3 rounded-full bg-black/70 px-3 py-1 text-xs font-bold text-white">DEMO</span>
                <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-gray-900">
                  <Smartphone className="h-3.5 w-3.5" /> Mobile-first
                </span>
              </div>
              <div className="p-5">
                <h3 className="text-lg font-bold">{lang === "es" ? tpl.industryEs : tpl.industryEn}</h3>
                <p className="mt-1 text-sm text-gray-600">{tpl.demoCompany}</p>
                <p className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-emerald-800">
                  {lang === "es" ? "Abrir demo" : "Open demo"} <ArrowRight className="h-4 w-4" />
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-[#f4f6f4] py-14 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 sm:px-8 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-black">{t.howTitle}</h2>
            <ol className="mt-6 space-y-5">
              {t.steps.map(([num, title, body]) => (
                <li key={num} className="flex gap-4">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#0c1f1a] text-base font-black text-white">{num}</span>
                  <div>
                    <h3 className="font-bold">{title}</h3>
                    <p className="mt-1 text-gray-600">{body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">
            <h2 className="text-2xl font-black">{t.sendTitle}</h2>
            <ul className="mt-5 space-y-3">
              {t.sendItems.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-gray-800">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" /> {item}
                </li>
              ))}
            </ul>
            <p className="mt-5 flex items-start gap-2 rounded-xl bg-amber-50 p-4 text-sm font-semibold text-amber-900">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" />
              {lang === "es"
                ? "Nunca envíe contraseñas ni datos bancarios. Su material se usa solo para su vista previa."
                : "Never send passwords or bank details. Your material is used only for your preview."}
            </p>
            <p className="mt-4 text-sm text-gray-600">{t.langNote}</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-2">
          <article className="rounded-2xl border border-gray-200 p-6 sm:p-8">
            <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold uppercase tracking-wide text-emerald-900">{t.caseLabel}</span>
            <h2 className="mt-4 text-2xl font-black">{t.caseTitle}: An-Thai Engineering</h2>
            <p className="mt-3 text-gray-600">{t.caseBody}</p>
            <a href="https://an-thai.com/" target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 font-bold text-emerald-800 underline underline-offset-4">
              {t.caseLink} <ArrowRight className="h-4 w-4" />
            </a>
            <p className="mt-3 text-xs leading-relaxed text-gray-500">
              {lang === "es"
                ? "Verificado en vivo el 2026-12-15. Solo se muestran trabajos reales con permiso confirmado; el resto son demos identificadas."
                : "Verified live on 2026-12-15. Only real work with confirmed permission is shown as a case; everything else is a labelled demo."}
            </p>
          </article>

          <article className="rounded-2xl bg-[#0c1f1a] p-6 text-white sm:p-8">
            <Clapperboard className="h-8 w-8 text-emerald-300" />
            <h2 className="mt-4 text-2xl font-black">{t.videoTitle}</h2>
            <p className="mt-3 text-white/80">{t.videoBody}</p>
            <div className="mt-6 grid grid-cols-3 gap-3">
              {t.videoFrames.map((frame, i) => (
                <figure key={frame} className="rounded-xl border border-white/15 bg-white/5 p-3">
                  <div className="grid aspect-video place-items-center rounded-lg bg-white/10 text-center text-[11px] font-bold leading-tight text-white/80">
                    {frame.split(" - ")[0]}
                  </div>
                  <figcaption className="mt-2 text-[11px] leading-snug text-white/60">{frame}</figcaption>
                  {i === 0 ? <p className="mt-1 text-[10px] text-white/40">Sample storyboard - fictional project</p> : null}
                </figure>
              ))}
            </div>
          </article>
        </div>
        <p className="mt-10 text-xs leading-relaxed text-gray-500">{t.creditNote}</p>
      </section>
    </div>
  );
}
