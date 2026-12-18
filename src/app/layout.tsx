import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { InsightChrome } from "@/components/insight/InsightChrome";
import { InsightHeader } from "@/components/insight/InsightHeader";
import { InsightFooter } from "@/components/insight/InsightFooter";
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";
import { generateOrganizationSchema } from "@/lib/metadata";
import { siteConfig } from "@/data/site-config";
import "./globals.css";

const STUDIO_STATIC_EXPORT = process.env.STUDIO_STATIC_EXPORT;

export const metadata: Metadata = {
  title: { default: `${siteConfig.tagline} | ${siteConfig.name}`, template: `%s | ${siteConfig.name}` },
  description: siteConfig.description,
  metadataBase: new URL(siteConfig.url),
  keywords: [
    "engineering supplier verification Asia",
    "construction materials sourcing China",
    "Vietnam supplier verification",
    "steel structure factory audit",
    "PEB sourcing Asia",
    "prefab supplier verification",
    "construction materials inspection Asia",
    "engineering procurement advisor",
  ],
  authors: [{ name: siteConfig.author }],
  // One tab icon for the whole site: the SR mark (same artwork as the top bars).
  icons: {
    icon: [{ url: "/brand/sr-studio-mark.svg", type: "image/svg+xml" }],
    apple: [{ url: "/brand/sr-apple-touch-icon.png", sizes: "180x180" }],
  },
  robots: { index: process.env.STUDIO_STATIC_EXPORT !== "true", follow: process.env.STUDIO_STATIC_EXPORT !== "true" },
  openGraph: { type: "website", locale: siteConfig.locale, url: siteConfig.url, siteName: siteConfig.name, title: `${siteConfig.tagline} | ${siteConfig.name}`, description: siteConfig.description, images: [{ url: "/brand/og-default.png", width: 1200, height: 630, alt: siteConfig.name }] },
  twitter: { card: "summary_large_image", title: `${siteConfig.tagline} | ${siteConfig.name}`, description: siteConfig.description, images: ["/brand/og-default.png"] },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta name="google-adsense-account" content="ca-pub-4813203643604350" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(generateOrganizationSchema()) }} />
      </head>
      <body className="font-sans antialiased">
        <InsightChrome insight={<InsightHeader />}><Header /></InsightChrome>
        <main className="min-h-screen">{children}</main>
        <InsightChrome insight={<InsightFooter />}><Footer /></InsightChrome>
        {/* /_vercel/* only exists on Vercel; the Cloudflare Pages export would 404 */}
        {STUDIO_STATIC_EXPORT !== "true" && (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        )}
        <GoogleAnalytics />
      </body>
    </html>
  );
}
