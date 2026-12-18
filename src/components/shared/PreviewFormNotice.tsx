import { siteConfig } from "@/data/site-config";

/** The static Cloudflare preview has no /api, so its forms say so instead of failing on send. */
export const STATIC_PREVIEW = process.env.NEXT_PUBLIC_STATIC_PREVIEW === "1";

export function PreviewFormNotice() {
  return (
    <p className="rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
      This preview cannot send forms. Email{" "}
      <a className="font-semibold underline" href={`mailto:${siteConfig.contact.email}`}>{siteConfig.contact.email}</a>.
    </p>
  );
}
