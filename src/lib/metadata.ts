import { Metadata } from "next";
import { siteConfig } from "@/data/site-config";
import { STUDIO_PREVIEW_BUILD } from "@/lib/studio/seo";

interface PageMetadata {
  title: string;
  description: string;
  path: string;
  ogImage?: string | { src: string; width: number; height: number; alt: string };
  noIndex?: boolean;
  follow?: boolean;
  keywords?: string[];
}

export function generatePageMetadata({
  title,
  description,
  path,
  ogImage = "/brand/og-default.png",
  noIndex = false,
  follow = false,
  keywords,
}: PageMetadata): Metadata {
  const url = `${siteConfig.url}${path}`;
  // Preview/staging exports of Studio routes must not claim a production
  // canonical (that URL does not exist yet). Other pages are unaffected.
  // The home page and Studio routes are preview-isolated, so they omit it too.
  const previewStudioRoute = STUDIO_PREVIEW_BUILD && (path === "/" || path === "/studio" || path.startsWith("/studio/"));
  const fullTitle = `${title} | ${siteConfig.name}`;
  const image = typeof ogImage === "string"
    ? { url: ogImage, width: 1200, height: 630, alt: fullTitle }
    : { url: new URL(ogImage.src, siteConfig.url).href, width: ogImage.width, height: ogImage.height, alt: ogImage.alt };

  return {
    title: { absolute: fullTitle },
    description,
    keywords,
    metadataBase: new URL(siteConfig.url),
    alternates: previewStudioRoute ? undefined : { canonical: url },
    openGraph: {
      title: fullTitle,
      description,
      url: previewStudioRoute ? undefined : url,
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      type: "website",
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [typeof ogImage === "string" ? ogImage : image],
    },
    robots: (noIndex || STUDIO_PREVIEW_BUILD)
      ? { index: false, follow }
      : { index: true, follow: true },
  };
}

export function generateOrganizationSchema() {
  const organizationId = `${siteConfig.url}/#organization`;
  const serviceId = `${siteConfig.url}/#professional-service`;
  const personId = `${siteConfig.url}/about#james-cheng`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": organizationId,
        name: siteConfig.name,
        url: siteConfig.url,
        logo: `${siteConfig.url}/brand/source-rating-logo.svg`,
        description: siteConfig.description,
        sameAs: siteConfig.social.official.map((item) => item.href),
        founder: { "@id": personId },
        contactPoint: {
          "@type": "ContactPoint",
          email: siteConfig.contact.email,
          contactType: "sales",
          availableLanguage: ["English", "Chinese"],
        },
      },
      {
        "@type": "ProfessionalService",
        "@id": serviceId,
        name: siteConfig.name,
        url: siteConfig.url,
        parentOrganization: { "@id": organizationId },
        image: `${siteConfig.url}/brand/og-default.png`,
        description: siteConfig.description,
        areaServed: ["China", "Vietnam", "Southeast Asia"],
        serviceType: [
          "Engineering supplier verification",
          "Construction materials factory audit",
          "Technical supplier review",
          "Pre-shipment inspection",
          "Production monitoring",
          "Buyer-side engineering procurement support",
          "Free supplier risk screen",
        ],
        address: { "@type": "PostalAddress", addressCountry: "TH" },
      },
      {
        "@type": "Person",
        "@id": personId,
        name: "James Cheng",
        url: `${siteConfig.url}/about`,
        sameAs: [siteConfig.social.linkedin],
        worksFor: { "@id": organizationId },
      },
    ],
  };
}
