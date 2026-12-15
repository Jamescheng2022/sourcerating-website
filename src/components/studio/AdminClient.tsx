"use client";

import { useEffect, useState } from "react";
import type { StudioJob } from "@/lib/studio/core";
import { apiFetch, apiUrl } from "@/lib/studio/api-base";
import { AdminActions } from "./AdminActions";

export function AdminClient({ adminKey, configured }: { adminKey: string; configured: boolean }) {
  const [jobs, setJobs] = useState<StudioJob[] | null>(null);
  const [error, setError] = useState("");
  const effectiveKey = adminKey;
  const [effectiveConfigured] = useState(configured);

  useEffect(() => {
    // Always attempt: worker deployments authenticate via session cookie,
    // local app via the server-passed admin key header.
    apiFetch(`/api/studio/admin/jobs${effectiveKey ? `?key=${encodeURIComponent(effectiveKey)}` : ""}`, {
      headers: effectiveKey ? { "x-studio-admin-key": effectiveKey } : {},
    })
      .then(async (r) => {
        if (r.status === 503) throw new Error("unconfigured");
        if (!r.ok) throw new Error("unauthorized");
        return r.json();
      })
      .then((data) => setJobs(data.jobs as StudioJob[]))
      .catch((e) => setError(e instanceof Error ? e.message : "unauthorized"));
  }, [effectiveKey]);

  if (!effectiveConfigured && error === "unconfigured") {
    return (
      <main className="mx-auto max-w-2xl px-5 py-24">
        <h1 className="text-3xl font-black">Job dashboard not configured</h1>
        <p className="mt-4 leading-relaxed text-gray-600">
          Set <code className="rounded bg-gray-100 px-1.5 py-0.5">STUDIO_ADMIN_TOKEN</code> in the server environment to enable this dashboard. Jobs are never listed publicly.
        </p>
      </main>
    );
  }
  if (error) {
    return (
      <main className="mx-auto max-w-2xl px-5 py-24 text-center">
        <h1 className="text-3xl font-black">Access denied</h1>
        <p className="mt-4 text-gray-600">A valid dashboard key or admin sign-in is required.</p>
        <p className="mt-6">
          <a href="/auth/login?next=/studio/admin" style={{ fontWeight: 800, color: "#17654e", textDecoration: "underline", textUnderlineOffset: 4 }}>Sign in (staging admin)</a>
        </p>
      </main>
    );
  }
  if (!jobs) {
    return (
      <main className="mx-auto max-w-5xl px-5 py-12">
        <h1 className="text-3xl font-black">Studio jobs</h1>
        <p className="mt-2 text-sm text-gray-600">Loading…</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-5 py-12">
      <h1 className="text-3xl font-black">Studio jobs</h1>
      <p className="mt-2 text-sm text-gray-600">Preview TTL 14 days; retention 90 days, then delete. {jobs.length} job(s).</p>
      {jobs.length === 0 ? (
        <p className="mt-8 text-gray-600">No jobs yet. Run the synthetic dry-run (npm run studio:dry-run) to seed a test job.</p>
      ) : (
        <div className="mt-8 space-y-4">
          {jobs.map((job) => (
            <article key={job.id} className="rounded-2xl border border-gray-200 p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-lg font-bold">{job.renderModel.companyName}</h2>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${job.status === "awaiting-approval" ? "bg-amber-100 text-amber-900" : "bg-emerald-100 text-emerald-900"}`}>{job.status}</span>
              </div>
              <dl className="mt-3 grid gap-1 text-sm text-gray-700 sm:grid-cols-2">
                <div><dt className="inline font-semibold">Job: </dt><dd className="inline">{job.id} (rev {job.revision})</dd></div>
                <div><dt className="inline font-semibold">Source: </dt><dd className="inline">{job.source} · {new Date(job.createdAt).toLocaleString("en-GB")}</dd></div>
                <div><dt className="inline font-semibold">Template: </dt><dd className="inline">{job.templateSlug}</dd></div>
                <div><dt className="inline font-semibold">Submitter: </dt><dd className="inline">{job.submitterEmail}</dd></div>
                <div><dt className="inline font-semibold">Preview expires: </dt><dd className="inline">{new Date(job.previewExpiresAt).toLocaleDateString("en-GB")}</dd></div>
                <div><dt className="inline font-semibold">Delete after: </dt><dd className="inline">{new Date(job.deleteAfter).toLocaleDateString("en-GB")}</dd></div>
              </dl>
              <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 10 }}>
                <AdminActions jobId={job.id} adminKey={effectiveKey} />
                {job.outbox ? (
                  <p className="text-sm text-gray-700"><strong>Email:</strong> {job.outbox.status} · attempts {job.outbox.attempts} · to {job.outbox.to}{job.outbox.error ? ` · ${job.outbox.error}` : ""}</p>
                ) : null}
                {job.acceptedAttachments.length > 0 ? (
                  <p className="text-sm text-gray-700">
                    <strong>Materials:</strong>{" "}
                    {job.acceptedAttachments.map((name) => (
                      <span key={name} style={{ marginInlineEnd: 10, display: "inline-block" }}>
                        <a href={apiUrl(`/api/studio/admin-file?key=${encodeURIComponent(effectiveKey)}&jobId=${job.id}&name=${encodeURIComponent(name)}`)} style={{ color: "#17654e", fontWeight: 700, textDecoration: "underline", textUnderlineOffset: 3 }}>{name}</a>
                      </span>
                    ))}
                  </p>
                ) : null}
                {job.audit && job.audit.length > 0 ? (
                  <details>
                    <summary style={{ fontSize: 13, fontWeight: 700, cursor: "pointer" }}>Audit trail ({job.audit.length})</summary>
                    <ul style={{ marginTop: 6, fontSize: 12.5, color: "#4c5a66", lineHeight: 1.7 }}>
                      {job.audit.map((a, i) => (
                        <li key={i}>{new Date(a.at).toLocaleString("en-GB")} · {a.actor} · {a.action}: {a.from} → {a.to} (rev {a.revision}){a.note ? ` · “${a.note}”` : ""}</li>
                      ))}
                    </ul>
                  </details>
                ) : null}
              </div>
              {(job.renderModel.approvalReasons?.length ?? 0) > 0 ? (
                <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm font-semibold text-amber-900">Approval needed: {(job.renderModel.approvalReasons ?? []).join(" ")}</p>
              ) : null}
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
