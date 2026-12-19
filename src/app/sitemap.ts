import type { MetadataRoute } from "next";
import { indexableBlogPosts } from "@/data/blog";
import { siteConfig } from "@/data/site-config";
import { studioEnabled } from "@/lib/studio/availability";
import { LOCALES } from "@/lib/studio/i18n";

// Metadata routes are generated at build time; declaring them static keeps the
// same file valid for the staging static export (`output: "export"`).
export const dynamic = "force-static";

const staticRoutes = [
  ["/", "weekly", 1],
  ["/services", "monthly", 0.9],
  ["/buyer-decisions", "monthly", 0.95],
  ["/pricing", "monthly", 0.85],
  ["/playbook", "monthly", 0.95],
  ["/risk-screen", "weekly", 0.95],
  ["/industries", "monthly", 0.85],
  ["/case-studies", "monthly", 0.8],
  ["/about", "monthly", 0.75],
  ["/contact", "monthly", 0.9],
  ["/studio", "monthly", 0.85],
  ["/studio/request", "monthly", 0.8],
  ["/blog", "weekly", 0.7],
  ["/faq", "monthly", 0.7],
  ["/privacy", "yearly", 0.3],
  ["/terms", "yearly", 0.3],
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  // The Studio service is advertised only when it is actually enabled with a
  // durable backend; otherwise the demo pages stay reachable but unlisted.
  const studioRoutes = new Set(["/studio", "/studio/request"]);
  const enabled = studioEnabled();
  const pages: MetadataRoute.Sitemap = staticRoutes
    .filter(([path]) => enabled || !studioRoutes.has(path))
    .map(
      ([path, changeFrequency, priority]) => ({
        url: `${siteConfig.url}${path}`,
        changeFrequency,
        priority,
      }),
    );

  const posts: MetadataRoute.Sitemap = indexableBlogPosts.map((post) => ({
    url: `${siteConfig.url}/blog/${post.slug}`,
    lastModified: new Date(`${post.dateModified ?? post.date}T00:00:00Z`),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  // The main V2 entry is indexable in production under the layered release
  // policy; interactive sample pages stay noindex and are never listed here.
  const v2Pages: MetadataRoute.Sitemap = LOCALES.map((locale) => ({
    url: `${siteConfig.url}/studio/${locale.code}/v2`,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [...pages, ...v2Pages, ...posts];
}
