import type { NextConfig } from "next";

// The staging Worker serves a static export of this app (Workers Assets).
// The export mode is a committed, testable switch instead of an ad-hoc
// patch applied to a temporary branch copy at deploy time, so the bytes that
// are deployed can be rebuilt from the repository at a known commit.
const staticExport = process.env.STUDIO_STATIC_EXPORT === "true";

const base: NextConfig = staticExport
  ? {
      output: "export",
      images: { unoptimized: true },
      // Security headers for the static export are applied by the Worker
      // (cloudflare/staging/src/index.ts). `headers()` is not available in
      // export mode, so it is omitted rather than silently ignored.
    }
  : {
      images: { formats: ["image/avif", "image/webp"] },
      // This build has no durable Studio backend, so enquiries go by email
      // instead of a form that could only fail.
      env: { NEXT_PUBLIC_STUDIO_MANUAL_INTAKE: process.env.NEXT_PUBLIC_STUDIO_MANUAL_INTAKE ?? "1" },
      // The article feed used to live on "/": keep its search and topic links.
      redirects: async () => ["q", "topic"].map((key) => ({
        source: "/",
        has: [{ type: "query" as const, key }],
        destination: "/blog",
        permanent: false,
      })),
      // Vercel previews only: the domain lookup is a Cloudflare Pages Function,
      // so borrow the one on the isolated Studio preview. Production is unset.
      rewrites: async () => process.env.VERCEL_ENV === "preview"
        ? [{ source: "/api/domains/:path*", destination: "https://sr-studio-preview.pages.dev/api/domains/:path*" }]
        : [],
      headers: async () => [
        {
          source: "/(.*)",
          headers: [
            { key: "X-Frame-Options", value: "DENY" },
            { key: "X-Content-Type-Options", value: "nosniff" },
            { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
            ...(process.env.VERCEL_ENV === "preview" ? [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] : []),
          ],
        },
      ],
    };

const nextConfig: NextConfig = base;

export default nextConfig;
