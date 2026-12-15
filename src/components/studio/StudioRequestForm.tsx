"use client";

import { useState, FormEvent } from "react";
import { Send, ShieldCheck } from "lucide-react";
import { STUDIO_TEMPLATES, getTemplate } from "@/lib/studio/core";
import { getDict, LOCALES, type LocaleCode } from "@/lib/studio/i18n";

type FormState = "idle" | "loading" | "success" | "error";

const inputCls =
  "w-full rounded-md border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-600/30";
const labelCls = "mb-1.5 block text-sm font-medium text-gray-700";

export function StudioRequestForm({ locale = "en", initialTemplate }: { locale?: LocaleCode; initialTemplate?: string }) {
  const dict = getDict(locale);
  const [state, setState] = useState<FormState>("idle");
  const [message, setMessage] = useState<string>("");
  const industryLabel = (slug: string) =>
    slug === "engineering-testing" ? dict.indEngineering
    : slug === "industrial-equipment" ? dict.indEquipment
    : slug === "trading" ? dict.indTrading
    : slug === "construction-steel" ? dict.indConstruction
    : slug === "building-materials-precast" ? dict.indPrecast
    : dict.indAdvisory;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("loading");
    setMessage("");
    const form = e.currentTarget;
    const data = new FormData(form);
    const files = data.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
    const bad = files.filter((f) => !/\.(pdf|png|jpe?g|webp|txt)$/i.test(f.name) || f.size > 10 * 1024 * 1024);
    if (bad.length > 0) {
      setState("error");
      setMessage(`${dict.fErrFiles} (${bad.map((f) => f.name).join(", ")})`);
      return;
    }

    const response = await fetch("/api/studio/intake", { method: "POST", body: data }).catch(() => null);
    const body = await response?.json().catch(() => null);
    if (response?.ok && body?.ok) {
      form.reset();
      setState("success");
      setMessage(body.message || dict.fReceived);
      return;
    }
    setState("error");
    const serverError = typeof body?.error === "string" ? body.error : "";
    setMessage(
      serverError.includes("consent") ? dict.fErrConsent
      : serverError.includes("required") ? dict.fErrRequired
      : dict.fErrGeneric,
    );
  }

  if (state === "success") {
    return (
      <div className="rounded-md border border-emerald-200 bg-emerald-50 p-7">
        <h3 className="mb-2 text-xl font-bold text-emerald-950">{dict.fReceived}</h3>
        <p className="text-emerald-900">{message}</p>
        <p className="mt-2 text-sm text-emerald-800">{dict.fReceivedBody}</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
        <label htmlFor="studio-fax-number">Fax number</label>
        <input id="studio-fax-number" name="fax_number" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="company" className={labelCls}>{dict.fCompany} *</label>
          <input id="company" name="company" required maxLength={160} className={inputCls} />
        </div>
        <div>
          <label htmlFor="email" className={labelCls}>{dict.fEmail} *</label>
          <input id="email" name="email" type="email" required maxLength={160} className={inputCls} dir="ltr" placeholder="you@company.com" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="template" className={labelCls}>{dict.fTemplate} *</label>
          <select id="template" name="template" required defaultValue={initialTemplate && getTemplate(initialTemplate) ? initialTemplate : "engineering-testing"} className={inputCls}>
            {STUDIO_TEMPLATES.map((t) => (
              <option key={t.slug} value={t.slug}>{industryLabel(t.slug)}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="language" className={labelCls}>{dict.fLanguage} *</label>
          <select id="language" name="language" required defaultValue={locale} className={inputCls}>
            {LOCALES.map((l) => (
              <option key={l.code} value={l.code} lang={l.code}>{l.native}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="phone" className={labelCls}>{dict.fPhone}</label>
        <input id="phone" name="phone" maxLength={60} className={inputCls} dir="ltr" placeholder="+66 ..." />
      </div>

      <div>
        <label htmlFor="products" className={labelCls}>{dict.fProducts} *</label>
        <textarea id="products" name="products" required rows={4} maxLength={2000} className={inputCls} />
      </div>
      <div>
        <label htmlFor="services" className={labelCls}>{dict.fServices}</label>
        <textarea id="services" name="services" rows={3} maxLength={2000} className={inputCls} />
      </div>
      <div>
        <label htmlFor="about" className={labelCls}>{dict.fAbout}</label>
        <textarea id="about" name="about" rows={4} maxLength={3000} className={inputCls} />
      </div>

      <div>
        <label htmlFor="files" className={labelCls}>{dict.fFiles}</label>
        <input id="files" name="files" type="file" multiple accept=".pdf,.png,.jpg,.jpeg,.webp,.txt" className={`${inputCls} bg-white`} />
        <p className="mt-1.5 text-xs leading-relaxed text-gray-500">{dict.fFilesHelp}</p>
      </div>

      <label className="flex items-start gap-3 rounded-md border border-gray-200 bg-gray-50 p-4 text-sm text-gray-800">
        <input type="checkbox" name="consent" value="true" required className="mt-0.5 h-4 w-4 shrink-0" />
        <span>{dict.fConsent} *</span>
      </label>

      <p className="flex items-start gap-2 text-sm font-semibold text-amber-900">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" />
        {dict.fNever}
      </p>

      {state === "error" && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{message}</div>
      )}

      <button
        type="submit"
        disabled={state === "loading"}
        className="inline-flex items-center gap-2 rounded-full bg-[#0c1f1a] px-6 py-3.5 text-base font-bold text-white hover:bg-[#143129] disabled:opacity-50"
      >
        <Send className="h-5 w-5" /> {state === "loading" ? dict.fSending : dict.fSubmit}
      </button>
    </form>
  );
}
