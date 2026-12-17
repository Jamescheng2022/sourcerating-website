import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTemplate, STUDIO_TEMPLATES } from "@/lib/studio/core";
import { LegacyToV2 } from "@/components/studio/LegacyToV2";
import { STUDIO_V2_ONLY } from "@/lib/studio/preview-mode";
import { DemoSite, type DemoSection } from "@/components/studio/DemoSite";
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

const SECTIONS = ["", "products", "services", "contact"] as const;

export async function generateMetadata({ params }: { params: Promise<{ path: string[] }> }): Promise<Metadata> {
  const { path } = await params;
  const tpl = getTemplate(path[0] || "");
  if (!tpl) return generatePageMetadata({ title: "Demo not found", description: "Demo template.", path: "/studio", noIndex: true });
  const section = (path[1] || "") as DemoSection;
  const suffix = section ? ` - ${section[0].toUpperCase()}${section.slice(1)}` : "";
  return generatePageMetadata({
    title: `${tpl.demoCompany.replace(" (demo)", "")} (Demo)${suffix}`,
    description: `${tpl.demoTaglineEn} Illustrative template by SourceRating Studio - fictional company.`,
    path: `/studio/demo/${tpl.slug}${section ? `/${section}` : ""}`,
    ogImage: tpl.image,
    noIndex: true,
  });
}

export default async function DemoPage({ params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const tpl = getTemplate(path[0] || "");
  const section = (path[1] || "") as DemoSection;
  if (!tpl || !(SECTIONS as readonly string[]).includes(section) || path.length > 2) notFound();
  if (STUDIO_V2_ONLY) return <LegacyToV2 locale="en" rest={["demo", ...path]} />;
  return <DemoSite tpl={tpl} section={section} locale="en" prefix="/studio" />;
}
