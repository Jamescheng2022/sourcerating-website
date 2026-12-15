import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getTemplate } from "@/lib/studio/core";
import { loadJob } from "@/lib/studio/store";
import { verifyPreviewTokenNow } from "@/lib/studio/token";
import { PreviewActions } from "@/components/studio/PreviewActions";
import "../../studio.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Private preview | SourceRating Studio",
  description: "Private customer preview. Not indexed.",
  robots: { index: false, follow: false },
};

function previewSecret(): string | null {
  const secret = process.env.STUDIO_PREVIEW_SECRET;
  if (secret) return secret;
  // Local development only; production must set STUDIO_PREVIEW_SECRET.
  return process.env.NODE_ENV !== "production" ? "studio-local-dev-secret-change-me" : null;
}

export default async function PreviewPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const secret = previewSecret();
  const verified = secret ? verifyPreviewTokenNow(token, secret) : null;
  const job = verified ? await loadJob(verified.jobId) : null;

  if (!verified || !job) {
    return (
      <div className="ws-page"><main className="mx-auto max-w-xl px-5 py-24 text-center">
        <h1 className="text-3xl font-black">Preview unavailable</h1>
        <p className="mt-4 text-gray-600">
          This private preview link is invalid or has expired (previews last 14 days). Reply to your SourceRating Studio email to request a fresh link - please do not share this link publicly.
        </p>
        <Link href="/studio" className="mt-8 inline-block rounded-full bg-[#0c1f1a] px-6 py-3 font-bold text-white">Back to SourceRating Studio</Link>
      </main></div>
    );
  }

  const tpl = getTemplate(job.templateSlug);
  const accent = tpl?.accent || "#0c1f1a";
  const imageFiles = job.acceptedAttachments.filter((n) => /\.(png|jpe?g|webp)$/i.test(n));
  const logoFile = imageFiles.find((n) => /logo/i.test(n));
  const photoFiles = imageFiles.filter((n) => n !== logoFile).slice(0, 6);
  const fileUrl = (name: string) => `/api/studio/preview-file?token=${encodeURIComponent(token)}&name=${encodeURIComponent(name)}`;
  const expires = new Date(job.previewExpiresAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

  return (
    <div className="ws-page"><main className="min-h-screen bg-white text-gray-950">
      <div className="bg-[#0c1f1a] px-5 py-3 text-center text-sm font-semibold text-white">
        Private preview - expires {expires}. Draft for your approval: claims marked &ldquo;to be confirmed&rdquo; are not published.
      </div>
      <header className="border-b border-gray-200">
        <div className="mx-auto max-w-5xl px-5 py-5 flex items-center gap-4">
          {logoFile ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={fileUrl(logoFile)} alt="" style={{ height: 48, width: "auto", maxWidth: 180, objectFit: "contain" }} />
          ) : null}
          <div>
            <p className="text-xl font-black sm:text-2xl" style={{ color: accent }}>{job.renderModel.companyName}</p>
            <p className="mt-1 text-gray-600">{job.renderModel.tagline}</p>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-5xl px-5 py-8">
        <div className="relative aspect-[16/9] overflow-hidden rounded-3xl sm:aspect-[21/9]">
          {tpl ? <Image src={tpl.image} alt="" fill priority className="object-cover" sizes="(max-width: 1024px) 100vw, 1024px" /> : null}
        </div>
        {photoFiles.length > 0 ? (
          <section className="mt-8">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {photoFiles.map((name) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={name} src={fileUrl(name)} alt="" style={{ width: "100%", height: 160, objectFit: "cover", borderRadius: 12 }} />
              ))}
            </div>
          </section>
        ) : null}
        {job.renderModel.sections.map((section) => (
          <section key={section.key} className="mt-10">
            <h2 className="text-2xl font-black">{section.title}</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {section.items.map((item) => (
                <li key={item} className="rounded-2xl border border-gray-200 p-5 font-semibold">{item}</li>
              ))}
            </ul>
          </section>
        ))}
        <section className="mt-10 rounded-2xl bg-gray-50 p-6">
          <h2 className="text-xl font-black">Contact</h2>
          <p className="mt-2 text-gray-800">{job.renderModel.contactLine}</p>
          <p className="mt-3 text-sm text-gray-500">
            Revision {job.revision} · Prepared from material you supplied on {new Date(job.createdAt).toLocaleDateString("en-GB")}.
            Reply to your Studio email to request changes - a new revision keeps the same private address family with a fresh expiry.
          </p>
          <p className="mt-3 text-sm font-semibold" aria-live="polite">
            Status: {job.status}
            {job.customerNote ? ` · Your last note: “${job.customerNote}”` : ""}
          </p>
          <PreviewActions token={token} />
          {job.renderModel.approvalReasons.length > 0 ? (
            <p className="mt-3 rounded-xl bg-amber-50 p-4 text-sm font-semibold text-amber-900">
              Before publishing we will confirm with you: {job.renderModel.approvalReasons.join(" ")}
            </p>
          ) : null}
        </section>
        <p className="mt-8 text-xs text-gray-400">Private preview by SourceRating Studio. This page is unguessable, unindexed and expires automatically.{tpl ? ` Photo: ${tpl.imageCredit}.` : ""}</p>
      </div>
    </main></div>
  );
}
