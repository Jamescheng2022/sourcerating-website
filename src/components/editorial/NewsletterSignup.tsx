"use client";

import { useId, useState, type FormEvent } from "react";
import {
  normalizeTenderBucketPreferences,
  TENDER_DEADLINE_WINDOWS,
  type TenderBucketOptions,
} from "@/lib/tender-buckets";

type State = { tone: "idle" | "busy" | "done" | "error"; message: string };

const FAILED = "Could not subscribe. Please try again.";

// The production Next/Vercel route proxies to the D1-backed Cloudflare worker.
// Deployments without that backend keep the form hidden instead of showing a
// form that can only fail.
const AVAILABLE = process.env.NEXT_PUBLIC_STATIC_PREVIEW === "1" || process.env.NEXT_PUBLIC_SUBSCRIBE_ENABLED === "1";

const DEADLINE_LABELS = {
  all: "All deadlines",
  "30d": "Next 30 days",
  "60d": "Next 60 days",
  "90d": "Next 90 days",
} as const;

/** One line: email and button. Tender views add a compact, optional digest bucket row. */
export function NewsletterSignup({ tenderOptions }: { tenderOptions?: TenderBucketOptions } = {}) {
  const id = useId();
  const formId = `${id}-form`;
  const emailId = `${id}-email`;
  const [state, setState] = useState<State>({ tone: "idle", message: "" });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const tenderBucket = tenderOptions
      ? normalizeTenderBucketPreferences({
        country: data.get("tender_country"),
        category: data.get("tender_category"),
        deadline: data.get("tender_deadline"),
        frequency: "weekly",
      })
      : undefined;
    if (tenderOptions && !tenderBucket) {
      setState({ tone: "error", message: "Please check the tender digest preferences." });
      return;
    }
    setState({ tone: "busy", message: "Subscribing…" });
    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: data.get("email"),
          path: window.location.pathname,
          company_fax: data.get("company_fax"),
          ...(tenderBucket ? { tender_bucket: tenderBucket } : {}),
        }),
        signal: AbortSignal.timeout?.(15_000),
      });
      const body = await response.json().catch(() => null);
      if (!response.ok || !body?.ok) {
        setState({ tone: "error", message: body?.error || FAILED });
        return;
      }
      form.reset();
      setState({ tone: "done", message: body.status === "already" ? "You are already subscribed." : "Subscribed. Thank you." });
    } catch {
      setState({ tone: "error", message: FAILED });
    }
  }

  if (!AVAILABLE) return null;

  return (
    <section className="sr-subscribe" aria-label="Newsletter">
      {/* method="post" keeps the address out of the page URL if JavaScript has not loaded. */}
      <form id={formId} method="post" action="/api/subscribe" onSubmit={submit}>
        <label htmlFor={emailId} className="sr-only">Email address for new SR Insight articles</label>
        <input id={emailId} type="email" name="email" required maxLength={254} autoComplete="email" placeholder="Email address" />
        <input type="text" name="company_fax" className="sr-subscribe-trap" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        <button type="submit" disabled={state.tone === "busy"}>Subscribe</button>
      </form>
      {tenderOptions && (
        <div className="sr-subscribe-buckets" data-tender-bucket-preferences role="group" aria-label="Tender digest preferences">
          <span className="sr-subscribe-buckets-title">Tender digest · Weekly · Open only</span>
          <label>
            <span className="sr-only">Tender digest country</span>
            <select form={formId} name="tender_country" defaultValue="">
              <option value="">All countries</option>
              {tenderOptions.countries.map((country) => <option key={country} value={country}>{country}</option>)}
            </select>
          </label>
          <label>
            <span className="sr-only">Tender digest category</span>
            <select form={formId} name="tender_category" defaultValue="">
              <option value="">All categories</option>
              {tenderOptions.categories.map((category) => <option key={category} value={category}>{category}</option>)}
            </select>
          </label>
          <label>
            <span className="sr-only">Tender digest deadline window</span>
            <select form={formId} name="tender_deadline" defaultValue="all">
              {TENDER_DEADLINE_WINDOWS.map((deadlineWindow) => (
                <option key={deadlineWindow} value={deadlineWindow}>{DEADLINE_LABELS[deadlineWindow]}</option>
              ))}
            </select>
          </label>
        </div>
      )}
      <p className="sr-subscribe-note">
        <span role="status" data-tone={state.tone}>{state.message || "Unsubscribe anytime"}</span>
        {" · "}
        <a href="/privacy">Privacy</a>
      </p>
      <noscript><p className="sr-subscribe-note">Enable JavaScript to subscribe.</p></noscript>
    </section>
  );
}
