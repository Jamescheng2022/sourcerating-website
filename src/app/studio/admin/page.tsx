import type { Metadata } from "next";
import { listJobs, studioStorageMode } from "@/lib/studio/store";
import { isPreviewExpired, isPastRetention } from "@/lib/studio/core";
import "../studio.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Studio job dashboard | SourceRating Studio",
  robots: { index: false, follow: false },
};

// Minimal BCC-style adapter dashboard: jobs from the configured store,
// token-gated by STUDIO_ADMIN_TOKEN. Shows provenance, approval flags and
// expiry/retention - never attachment bytes or customer secrets.
export default async function StudioAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ key?: string }>;
}) {
  const { key } = await searchParams;
  const expected = process.env.STUDIO_ADMIN_TOKEN;

  if (!expected) {
    return (
      <div className="ws-page"><main className="mx-auto max-w-2xl px-5 py-24">
        <h1 className="text-3xl font-black">Job dashboard not configured</h1>
        <p className="mt-4 leading-relaxed text-gray-600">
          Set <code className="rounded bg-gray-100 px-1.5 py-0.5">STUDIO_ADMIN_TOKEN</code> in the server environment to enable this dashboard.
          Jobs are never listed publicly. Storage mode: <strong>{studioStorageMode()}</strong>.
        </p>
      </main></div>
    );
  }

  if (!key || key !== expected) {
    return (
      <div className="ws-page"><main className="mx-auto max-w-2xl px-5 py-24 text-center">
        <h1 className="text-3xl font-black">Access denied</h1>
        <p className="mt-4 text-gray-600">A valid dashboard key is required.</p>
      </main></div>
    );
  }

  const jobs = await listJobs();
  const nowIso = new Date().toISOString();

  return (
    <div className="ws-page"><main className="mx-auto max-w-5xl px-5 py-12">
      <h1 className="text-3xl font-black">Studio jobs</h1>
      <p className="mt-2 text-sm text-gray-600">
        Storage: {studioStorageMode()} · {jobs.length} job(s). Preview TTL 14 days; retention 90 days, then delete.
      </p>
      {jobs.length === 0 ? (
        <p className="mt-8 text-gray-600">No jobs yet. Run the synthetic dry-run (npm run studio:dry-run) to seed a test job.</p>
      ) : (
        <div className="mt-8 space-y-4">
          {jobs.map((job) => (
            <article key={job.id} className="rounded-2xl border border-gray-200 p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-lg font-bold">{job.renderModel.companyName}</h2>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${job.status === "awaiting-approval" ? "bg-amber-100 text-amber-900" : "bg-emerald-100 text-emerald-900"}`}>
                  {job.status}
                </span>
              </div>
              <dl className="mt-3 grid gap-1 text-sm text-gray-700 sm:grid-cols-2">
                <div><dt className="inline font-semibold">Job: </dt><dd className="inline">{job.id} (rev {job.revision})</dd></div>
                <div><dt className="inline font-semibold">Source: </dt><dd className="inline">{job.source} · {new Date(job.createdAt).toLocaleString("en-GB")}</dd></div>
                <div><dt className="inline font-semibold">Template: </dt><dd className="inline">{job.templateSlug}</dd></div>
                <div><dt className="inline font-semibold">Submitter: </dt><dd className="inline">{job.submitterEmail}</dd></div>
                <div><dt className="inline font-semibold">Preview expires: </dt><dd className="inline">{new Date(job.previewExpiresAt).toLocaleDateString("en-GB")}{isPreviewExpired(job, nowIso) ? " (expired)" : ""}</dd></div>
                <div><dt className="inline font-semibold">Delete after: </dt><dd className="inline">{new Date(job.deleteAfter).toLocaleDateString("en-GB")}{isPastRetention(job, nowIso) ? " (past retention - delete)" : ""}</dd></div>
                <div><dt className="inline font-semibold">Files accepted: </dt><dd className="inline">{job.acceptedAttachments.join(", ") || "none"}</dd></div>
                <div><dt className="inline font-semibold">Files quarantined: </dt><dd className="inline">{job.quarantinedAttachments.map((q) => `${q.name} (${q.reason})`).join("; ") || "none"}</dd></div>
              </dl>
              {job.renderModel.approvalReasons.length > 0 ? (
                <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm font-semibold text-amber-900">
                  Approval needed: {job.renderModel.approvalReasons.join(" ")}
                </p>
              ) : null}
            </article>
          ))}
        </div>
      )}
    </main></div>
  );
}
