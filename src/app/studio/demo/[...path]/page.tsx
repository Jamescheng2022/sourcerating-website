import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Mail, Phone } from "lucide-react";
import { getTemplate, STUDIO_TEMPLATES, type RenderModel, type StudioTemplate } from "@/lib/studio/core";
import { generatePageMetadata } from "@/lib/metadata";

export function generateStaticParams() {
  return STUDIO_TEMPLATES.flatMap((t) => [
    { path: [t.slug] },
    { path: [t.slug, "products"] },
    { path: [t.slug, "services"] },
    { path: [t.slug, "contact"] },
  ]);
}

const SECTIONS = ["", "products", "services", "contact"] as const;
type Section = (typeof SECTIONS)[number];

function modelFor(tpl: StudioTemplate): RenderModel {
  return {
    templateSlug: tpl.slug,
    companyName: tpl.demoCompany,
    tagline: tpl.demoTaglineEn,
    language: "en",
    sections: [
      { key: "products", title: "Products", items: tpl.demoProducts },
      { key: "services", title: "Services", items: tpl.demoServices },
    ],
    contactLine: "Demo contact - details shown only after a real order",
    isDraft: false,
    approvalRequired: false,
    approvalReasons: [],
  };
}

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
    description: `${tpl.demoTaglineEn} Demo template by SourceRating Studio - fictional company for layout only.`,
    path: `/studio/demo/${tpl.slug}${section ? `/${section}` : ""}`,
    ogImage: tpl.image,
    noIndex: true,
  });
}

export default async function DemoPage({ params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const tpl = getTemplate(path[0] || "");
  const section = (path[1] || "") as Section;
  if (!tpl || !SECTIONS.includes(section) || path.length > 2) notFound();

  const model = modelFor(tpl);
  const base = `/studio/demo/${tpl.slug}`;
  const nav: [string, string][] = [
    ["Home", base],
    ["Products", `${base}/products`],
    ["Services", `${base}/services`],
    ["Contact", `${base}/contact`],
  ];
  const active = (href: string) => {
    const seg = href === base ? "" : href.split("/").pop();
    return seg === section;
  };

  return (
    <div className="min-h-screen bg-white text-gray-950">
      <header className="sticky top-0 z-10 border-b border-gray-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-5 py-3">
          <Link href={base} className="min-w-0">
            <span className="block text-base font-black leading-tight" style={{ color: tpl.accent }}>
              {model.companyName.replace(" (demo)", "")}
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-wide text-gray-500">Demo template - fictional company</span>
          </Link>
          <Link href="/studio" className="shrink-0 rounded-full border border-gray-300 px-3 py-1.5 text-xs font-bold hover:bg-gray-50">
            SourceRating Studio
          </Link>
        </div>
        <nav aria-label="Demo site" className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-5 pb-3">
          {nav.map(([label, href]) => (
            <Link
              key={label}
              href={href}
              aria-current={active(href) ? "page" : undefined}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold ${active(href) ? "text-white" : "bg-gray-100 text-gray-800 hover:bg-gray-200"}`}
              style={active(href) ? { backgroundColor: tpl.accent } : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-5xl px-5 pb-16 pt-8">
        {section === "" && (
          <>
            <div className="relative aspect-[16/9] overflow-hidden rounded-3xl sm:aspect-[21/9]">
              <Image src={tpl.image} alt={tpl.industryEn} fill priority className="object-cover" sizes="(max-width: 1024px) 100vw, 1024px" />
            </div>
            <h1 className="mt-8 text-4xl font-black leading-tight sm:text-5xl">{model.tagline}</h1>
            <p className="mt-4 max-w-2xl text-lg text-gray-600">{tpl.demoAboutEn}</p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {model.sections.map((s) => (
                <Link key={s.key} href={`${base}/${s.key}`} className="group rounded-2xl border border-gray-200 p-6 hover:shadow-md">
                  <h2 className="text-xl font-bold">{s.title}</h2>
                  <p className="mt-2 text-gray-600">{s.items.join(" · ")}</p>
                  <span className="mt-4 inline-flex items-center gap-1 font-bold" style={{ color: tpl.accent }}>
                    View {s.title.toLowerCase()} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                  </span>
                </Link>
              ))}
            </div>
          </>
        )}

        {(section === "products" || section === "services") && (
          <>
            <h1 className="text-4xl font-black">
              {section === "products" ? "Products" : "Services"} - {model.companyName.replace(" (demo)", "")}
            </h1>
            <p className="mt-3 text-gray-600">{tpl.demoAboutEn}</p>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2">
              {model.sections.find((s) => s.key === section)?.items.map((item) => (
                <li key={item} className="rounded-2xl border border-gray-200 p-6">
                  <div className="relative mb-4 aspect-[16/8] overflow-hidden rounded-xl bg-gray-100">
                    <Image src={tpl.image} alt="" fill className="object-cover" sizes="(max-width: 640px) 100vw, 50vw" />
                  </div>
                  <h2 className="text-lg font-bold">{item}</h2>
                  <p className="mt-1 text-sm text-gray-600">Demo item - replaced with your real product or service.</p>
                </li>
              ))}
            </ul>
          </>
        )}

        {section === "contact" && (
          <>
            <h1 className="text-4xl font-black">Contact</h1>
            <p className="mt-3 max-w-xl text-gray-600">
              Real customer previews show your own phone and email here. This demo uses no real contact details.
            </p>
            <div className="mt-8 space-y-4">
              <p className="flex items-center gap-3 rounded-2xl border border-gray-200 p-5">
                <Phone className="h-5 w-5" style={{ color: tpl.accent }} /> {model.contactLine}
              </p>
              <p className="flex items-center gap-3 rounded-2xl border border-gray-200 p-5">
                <Mail className="h-5 w-5" style={{ color: tpl.accent }} /> Your contact email appears on your real preview.
              </p>
              <Link href="/studio/request" className="inline-flex items-center gap-2 rounded-full px-6 py-3.5 font-bold text-white" style={{ backgroundColor: tpl.accent }}>
                Get a free website preview <ArrowRight className="h-5 w-5" />
              </Link>
            </div>
          </>
        )}
      </main>

      <footer className="border-t border-gray-200 py-6">
        <p className="mx-auto max-w-5xl px-5 text-xs leading-relaxed text-gray-500">
          Demo by SourceRating Studio. Photo: {tpl.imageCredit}. Layout sample only - not a client website.
        </p>
      </footer>
    </div>
  );
}
