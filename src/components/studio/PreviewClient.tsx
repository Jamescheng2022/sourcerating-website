"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { getTemplate, type StudioJob } from "@/lib/studio/core";
import { apiFetch, apiUrl } from "@/lib/studio/api-base";
import { LOCALES, getDict, getPreviewChrome, isLocale, localeDir, type LocaleCode } from "@/lib/studio/i18n";
import { PreviewActions } from "./PreviewActions";

/** Best-effort locale before the job arrives (the preview URL has no locale). */
function guessLocale(): LocaleCode {
  try {
    const raw = (navigator.languages?.[0] || navigator.language || "en").toLowerCase();
    const base = raw.split("-")[0];
    const match = LOCALES.find((l) => l.code === base);
    if (match) return match.code;
  } catch {
    /* ignore */
  }
  return "en";
}

export function PreviewClient({ token: tokenProp }: { token: string }) {
  // Static exports prerender a placeholder token; the real token is the URL segment.
  const token = tokenProp !== "preview" ? tokenProp : (typeof window !== "undefined" ? window.location.pathname.split("/").filter(Boolean).pop() || tokenProp : tokenProp);
  const [job, setJob] = useState<StudioJob | null>(null);
  const [error, setError] = useState(false);
  // Browser locale is external state: read it the hydration-safe way so the
  // prerendered "en" chrome is replaced after mount without an effect-driven
  // second render.
  const fallbackLocale = useSyncExternalStore<LocaleCode>(
    () => () => {},
    guessLocale,
    () => "en",
  );

  useEffect(() => {
    let alive = true;
    apiFetch(`/api/studio/preview-data?token=${encodeURIComponent(token)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("bad"))))
      .then((data) => { if (alive) setJob(data.job as StudioJob); })
      .catch(() => { if (alive) setError(true); });
    return () => { alive = false; };
  }, [token]);

  if (error) {
    const d = getDict(fallbackLocale);
    return (
      <div className="ws-page" lang={fallbackLocale} dir={localeDir(fallbackLocale)}>
        <main className="mx-auto max-w-xl px-5 py-24 text-center">
          <h1 className="text-3xl font-black">{d.pvUnavailable}</h1>
          <p className="mt-4 text-gray-600">{d.pvUnavailableBody}</p>
          <Link href="/studio" className="mt-8 inline-block rounded-full bg-[#0c1f1a] px-6 py-3 font-bold text-white">{d.pvBack}</Link>
        </main>
      </div>
    );
  }
  if (!job) {
    const d = getDict(fallbackLocale);
    return (
      <div className="ws-page" lang={fallbackLocale} dir={localeDir(fallbackLocale)}>
        <main className="mx-auto max-w-xl px-5 py-24 text-center">
          <p className="text-gray-600">{d.pvLoading}</p>
        </main>
      </div>
    );
  }

  const lang: LocaleCode = isLocale(job.facts.language) ? job.facts.language : "en";
  const dict = getDict(lang);
  const chrome = getPreviewChrome(lang);
  const dir = localeDir(lang);
  const tpl = getTemplate(job.templateSlug);
  const accent = tpl?.accent || "#0c1f1a";
  const expires = new Date(job.previewExpiresAt).toLocaleDateString(lang, { day: "numeric", month: "short", year: "numeric" });
  const preparedOn = new Date(job.createdAt).toLocaleDateString(lang);
  const imageFiles = job.acceptedAttachments.filter((n) => /\.(png|jpe?g|webp)$/i.test(n));
  const logoFile = imageFiles.find((n) => /logo/i.test(n));
  const photoFiles = imageFiles.filter((n) => n !== logoFile).slice(0, 6);
  const fileUrl = (name: string) => apiUrl(`/api/studio/preview-file?token=${encodeURIComponent(token)}&name=${encodeURIComponent(name)}`);

  return (
    <div className="ws-page" lang={lang} dir={dir}>
      <main className="min-h-screen bg-white text-gray-950">
        <div className="bg-[#0c1f1a] px-5 py-3 text-center text-sm font-semibold text-white">
          {chrome.banner.replace("{date}", expires)} {dict.pvDraftNote}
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
            <h2 className="text-xl font-black">{dict.pvContact}</h2>
            <p className="mt-2 text-gray-800">{job.renderModel.contactLine}</p>
            <p className="mt-3 text-sm text-gray-500">
              {chrome.revisionLine.replace("{revision}", String(job.revision)).replace("{date}", preparedOn)}
            </p>
            <p className="mt-3 text-sm font-semibold" aria-live="polite">
              {dict.pvStatus}: {job.status}
              {job.customerNote ? ` · ${chrome.lastNote}: “${job.customerNote}”` : ""}
            </p>
            <PreviewActions
              token={token}
              labels={{
                approve: dict.pvApprove,
                revisionBtn: dict.pvRevisionBtn,
                noteLabel: dict.pvNoteLabel,
                approveDone: dict.pvApproveDone,
                revisionDone: dict.pvRevisionDone,
                fail: dict.pvActionFail,
              }}
            />
            {(job.renderModel.approvalReasons?.length ?? 0) > 0 ? (
              <p className="mt-3 rounded-xl bg-amber-50 p-4 text-sm font-semibold text-amber-900">
                {chrome.confirmPrefix} {(job.renderModel.approvalReasons ?? []).join(" ")}
              </p>
            ) : null}
          </section>
          <p className="mt-8 text-xs text-gray-400">
            {chrome.footer}
            {tpl ? ` ${chrome.photo.replace("{credit}", tpl.imageCredit)}` : ""}
          </p>
        </div>
      </main>
    </div>
  );
}
