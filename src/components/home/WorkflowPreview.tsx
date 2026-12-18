import { Check, FileText, Sparkles } from "lucide-react";

// A drawn example of the product, labelled as such: no real company, person or figure.
export function WorkflowPreview() {
  return (
    <figure className="min-w-0">
      <div className="overflow-hidden rounded-xl border border-[#d9e2dc] bg-white shadow-[0_24px_60px_-32px_rgba(22,36,31,0.35)]">
        <p className="border-b border-[#e6ede8] px-5 py-3 text-sm font-semibold text-[#16241f]">Project conversation</p>
        <div className="space-y-3 bg-[#f7f9f7] p-4 text-sm text-[#2b3b34] sm:p-5">
          <p className="mr-8 rounded-lg border border-[#e2e9e4] bg-white px-4 py-3">
            <span className="block text-xs font-semibold text-[#56675e]">Buyer</span>
            Please quote against drawing Rev B.
          </p>
          <div className="ml-8 rounded-lg bg-[#e4efe9] px-4 py-3">
            <span className="block text-xs font-semibold text-[#3f584c]">Supplier</span>
            Updated quotation attached.
            <span className="mt-2 flex items-center gap-2 rounded-md bg-white px-3 py-2 font-medium">
              <FileText size={16} aria-hidden="true" className="shrink-0 text-[#23684f]" />
              <span className="min-w-0 break-words">Quotation_Rev-B.pdf</span>
            </span>
          </div>
          <p className="flex items-start gap-2 rounded-lg border border-dashed border-[#c6d3cb] px-4 py-3 text-[#56675e]">
            <Sparkles size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
            AI summary: quotation updated to drawing Rev B. Not yet confirmed.
          </p>
          <p className="flex items-start gap-2 rounded-lg border border-[#23684f] bg-white px-4 py-3 font-semibold text-[#1c5440]">
            <Check size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
            Rev B confirmed by buyer and supplier · time recorded
          </p>
        </div>
      </div>
      <figcaption className="mt-3 text-center text-xs text-[#56675e]">Illustrative workflow</figcaption>
    </figure>
  );
}
