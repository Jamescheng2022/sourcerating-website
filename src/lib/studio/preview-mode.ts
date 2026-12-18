// The isolated preview (sr-studio-preview) shows one experience: v2. The build
// script sets NEXT_PUBLIC_STUDIO_V2_ONLY=1 for that export; the classic long
// pages (landing, request, privacy, credits, demo) stay in the repository but
// are not rendered in it: each classic route hands over to its v2 counterpart
// instead (see LegacyToV2). A normal `next build` / Vercel build leaves the flag
// unset, so production `main` serves exactly what it served before.
export const STUDIO_V2_ONLY = process.env.NEXT_PUBLIC_STUDIO_V2_ONLY === "1";

// Whether the rest of the site ("/" and /blog) is part of this build. Only the
// Studio-only preview export leaves it out; the whole-site export sets
// NEXT_PUBLIC_STATIC_PREVIEW next to the v2-only flag.
export const STUDIO_HAS_SITE = !STUDIO_V2_ONLY || process.env.NEXT_PUBLIC_STATIC_PREVIEW === "1";
