import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { StudioRequestForm } from "@/components/studio/StudioRequestForm";
import { generatePageMetadata } from "@/lib/metadata";
import "../studio.css";

export const metadata = generatePageMetadata({
  title: "Get a free website preview - SourceRating Studio",
  description:
    "Send your company name, logo, profile, photos and product list. Get a free private website preview. No login, no upfront payment. Never send passwords.",
  path: "/studio/request",
  keywords: ["free website preview", "B2B website request", "factory website preview"],
});

export default function StudioRequestPage() {
  return (
    <div className="ws-page ws-studio" style={{ background: "#f6f5f1" }}>
      <div className="ws-nav">
        <Link href="/studio" className="ws-logo">S<span>.</span><span>STUDIO</span></Link>
        <Link href="/studio/request" className="ws-nav-cta">Get a free preview</Link>
      </div>
      <section className="border-b border-gray-200 bg-[#f7f8f5] pb-12 pt-12 sm:pt-16">
        <div className="mx-auto max-w-3xl px-5">
          <p className="text-sm font-bold uppercase tracking-wide text-emerald-800">SourceRating Studio</p>
          <h1 className="mt-3 text-4xl font-black leading-tight sm:text-5xl">Get a free website preview</h1>
          <p className="mt-4 text-lg leading-relaxed text-gray-600">
            No login. No upfront payment. We build the preview only from facts you supply, and every claim is approved by you before anything goes live.
          </p>
        </div>
      </section>
      <section className="mx-auto max-w-3xl px-5 py-12">
        <p className="mb-8 flex items-start gap-2 rounded-xl bg-amber-50 p-4 text-sm font-semibold text-amber-900">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" />
          Never send passwords, bank details or ID numbers. If you use email instead, send the same items: company name, logo, profile/PDF, photos, products/services, contacts and language.
        </p>
        <StudioRequestForm />
      </section>
    </div>
  );
}
