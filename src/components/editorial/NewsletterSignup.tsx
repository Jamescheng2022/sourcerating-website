"use client";

import { useId, useState, type FormEvent } from "react";

type State = { tone: "idle" | "busy" | "done" | "error"; message: string };

const FAILED = "Could not subscribe. Please try again.";

// The production Next/Vercel route proxies to the D1-backed Cloudflare worker.
// Deployments without that backend keep the form hidden instead of showing a
// form that can only fail.
const AVAILABLE = process.env.NEXT_PUBLIC_STATIC_PREVIEW === "1" || process.env.NEXT_PUBLIC_SUBSCRIBE_ENABLED === "1";

/** One line: email and button. The address goes only to this site's /api/subscribe. */
export function NewsletterSignup() {
  const id = useId();
  const [state, setState] = useState<State>({ tone: "idle", message: "" });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setState({ tone: "busy", message: "Subscribing…" });
    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: data.get("email"), path: window.location.pathname, company_fax: data.get("company_fax") }),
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
      <form method="post" action="/api/subscribe" onSubmit={submit}>
        <label htmlFor={id} className="sr-only">Email address for new SR Insight articles</label>
        <input id={id} type="email" name="email" required maxLength={254} autoComplete="email" placeholder="Email address" />
        <input type="text" name="company_fax" className="sr-subscribe-trap" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        <button type="submit" disabled={state.tone === "busy"}>Subscribe</button>
      </form>
      <p className="sr-subscribe-note">
        <span role="status" data-tone={state.tone}>{state.message || "Unsubscribe anytime"}</span>
        {" · "}
        <a href="/privacy">Privacy</a>
      </p>
      <noscript><p className="sr-subscribe-note">Enable JavaScript to subscribe.</p></noscript>
    </section>
  );
}
