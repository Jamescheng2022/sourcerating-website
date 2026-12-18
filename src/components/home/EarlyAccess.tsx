"use client";
import { useState } from "react";
import { Copy, Mail } from "lucide-react";

// Registration is not open yet, so the request is an email the visitor sends
// themselves: nothing is submitted, stored or reported to analytics here.
export function EarlyAccess({ email }: { email: string }) {
  const [status, setStatus] = useState("");
  const href = `mailto:${email}?subject=${encodeURIComponent("Early access request")}&body=${encodeURIComponent("Company name:\nWork email:\n")}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setStatus("Email address copied");
    } catch {
      setStatus("Copy failed. Select the address and copy it.");
    }
  }

  return (
    <section id="early-access" aria-labelledby="early-access-title" className="scroll-mt-6 bg-[#12211f] px-4 py-14 text-center text-white sm:px-6">
      <h2 id="early-access-title" className="text-2xl font-bold tracking-tight sm:text-3xl">Request early access</h2>
      <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#c9d8d2]">Opens a draft in your email app. Nothing is sent until you send it.</p>
      <a href={href} className="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-white px-6 font-semibold text-[#12211f] hover:bg-[#e4efe9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
        <Mail size={18} aria-hidden="true" />
        Write the email
      </a>
      <p className="mt-4 flex flex-wrap items-center justify-center gap-3 text-sm">
        <span className="select-all break-all">{email}</span>
        <button type="button" onClick={copy} className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#56706a] px-4 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">
          <Copy size={15} aria-hidden="true" />
          Copy
        </button>
      </p>
      <p role="status" className="mt-2 min-h-[1.25rem] text-sm text-[#c9d8d2]">{status}</p>
    </section>
  );
}
