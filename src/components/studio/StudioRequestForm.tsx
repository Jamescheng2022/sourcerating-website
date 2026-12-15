"use client";

import { useState, FormEvent } from "react";
import { Send, ShieldCheck } from "lucide-react";
import { STUDIO_TEMPLATES } from "@/lib/studio/core";

type FormState = "idle" | "loading" | "success" | "error";

const inputCls =
  "w-full rounded-md border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-600/30";

export function StudioRequestForm() {
  const [state, setState] = useState<FormState>("idle");
  const [message, setMessage] = useState<string>("");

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
      setMessage(`These files cannot be accepted (PDF/photos up to 10 MB): ${bad.map((f) => f.name).join(", ")}. Please remove them and try again.`);
      return;
    }

    const response = await fetch("/api/studio/intake", { method: "POST", body: data }).catch(() => null);
    const body = await response?.json().catch(() => null);
    if (response?.ok && body?.ok) {
      form.reset();
      setState("success");
      setMessage(body.message || "Request received.");
      return;
    }
    setState("error");
    setMessage(body?.error || "The form could not send right now. Please try again shortly.");
  }

  if (state === "success") {
    return (
      <div className="rounded-md border border-emerald-200 bg-emerald-50 p-7">
        <h3 className="mb-2 text-xl font-bold text-emerald-950">Request received</h3>
        <p className="text-emerald-900">{message}</p>
        <p className="mt-2 text-sm text-emerald-800">
          Your private preview link will be sent to the email address you provided after review. Nothing is published without your approval.
        </p>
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
          <label htmlFor="company" className="mb-1.5 block text-sm font-medium text-gray-700">Company name *</label>
          <input id="company" name="company" required maxLength={160} className={inputCls} placeholder="Your company Ltd." />
        </div>
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-gray-700">Work email *</label>
          <input id="email" name="email" type="email" required maxLength={160} className={inputCls} placeholder="you@company.com" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="template" className="mb-1.5 block text-sm font-medium text-gray-700">Template *</label>
          <select id="template" name="template" required defaultValue="engineering-testing" className={inputCls}>
            {STUDIO_TEMPLATES.map((t) => (
              <option key={t.slug} value={t.slug}>{t.industryEn}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="language" className="mb-1.5 block text-sm font-medium text-gray-700">Preview language *</label>
          <select id="language" name="language" required defaultValue="en" className={inputCls}>
            <option value="en">English</option>
            <option value="es">Español</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="phone" className="mb-1.5 block text-sm font-medium text-gray-700">Phone / WhatsApp (optional)</label>
        <input id="phone" name="phone" maxLength={60} className={inputCls} placeholder="+66 ..." />
      </div>

      <div>
        <label htmlFor="products" className="mb-1.5 block text-sm font-medium text-gray-700">Products - one per line *</label>
        <textarea id="products" name="products" required rows={4} maxLength={2000} className={inputCls} placeholder={"Widget A\nWidget B"} />
      </div>
      <div>
        <label htmlFor="services" className="mb-1.5 block text-sm font-medium text-gray-700">Services - one per line (optional)</label>
        <textarea id="services" name="services" rows={3} maxLength={2000} className={inputCls} placeholder={"Installation\nAfter-sales support"} />
      </div>
      <div>
        <label htmlFor="about" className="mb-1.5 block text-sm font-medium text-gray-700">Company profile / notes (optional)</label>
        <textarea id="about" name="about" rows={4} maxLength={3000} className={inputCls} placeholder="Tell us about your company, capacity and markets. Claims such as certifications are checked before publishing." />
      </div>

      <div>
        <label htmlFor="files" className="mb-1.5 block text-sm font-medium text-gray-700">Logo, profile PDF, photos (optional)</label>
        <input id="files" name="files" type="file" multiple accept=".pdf,.png,.jpg,.jpeg,.webp,.txt" className={`${inputCls} bg-white`} />
        <p className="mt-1.5 text-xs leading-relaxed text-gray-500">
          PDF or photos, up to 10 MB each, max 10 files. Files are checked and quarantined if they do not match their type.
        </p>
      </div>

      <label className="flex items-start gap-3 rounded-md border border-gray-200 bg-gray-50 p-4 text-sm text-gray-800">
        <input type="checkbox" name="consent" value="true" required className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          I confirm I may submit this material and agree that SourceRating Studio may use it only to prepare my free preview and contact me about it. *
        </span>
      </label>

      <p className="flex items-start gap-2 text-sm font-semibold text-amber-900">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" />
        Never send passwords, bank details or ID numbers in this form or by email.
      </p>

      {state === "error" && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{message}</div>
      )}

      <button
        type="submit"
        disabled={state === "loading"}
        className="inline-flex items-center gap-2 rounded-full bg-[#0c1f1a] px-6 py-3.5 text-base font-bold text-white hover:bg-[#143129] disabled:opacity-50"
      >
        <Send className="h-5 w-5" /> {state === "loading" ? "Sending..." : "Get a free website preview"}
      </button>
    </form>
  );
}
