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
      headers: async () => [
        {
          source: "/(.*)",
          headers: [
            { key: "X-Frame-Options", value: "DENY" },
            { key: "X-Content-Type-Options", value: "nosniff" },
            { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          ],
        },
      ],
    };

const nextConfig: NextConfig = base;

export default nextConfig;
