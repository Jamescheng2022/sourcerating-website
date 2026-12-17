"use client";

import { Check } from "lucide-react";
import type { PickDict } from "@/lib/studio/pick-i18n";
import { V2_EXTRAS, toggleExtra, type V2Extra } from "@/lib/studio/v2";

// The tick-to-choose extras, shared by the pricing view and the enquiry view (one
// state in V2Experience serves both). Native checkboxes, so keyboard, screen readers
// and touch work without extra code; the drawn box is only the look.
export function extraLabels(pick: PickDict): Record<V2Extra, string> {
  return { template: pick.addTpl, brochure: pick.addBro, video: pick.addVid, languages: pick.addLang };
}

export function V2Extras({
  pick,
  extras,
  onExtras,
  templateTitle,
  note = false,
}: {
  pick: PickDict;
  extras: readonly V2Extra[];
  onExtras: (next: V2Extra[]) => void;
  templateTitle: string;
  note?: boolean;
}) {
  const labels = extraLabels(pick);
  return (
    <div className="v2-ex" role="group" aria-labelledby="v2-ex-t">
      <h3 id="v2-ex-t">{pick.addT}</h3>
      <ul className="v2-ex-list">
        {V2_EXTRAS.map((key) => (
          <li key={key}>
            <label className="v2-ex-item" data-extra={key}>
              <input type="checkbox" checked={extras.includes(key)} onChange={() => onExtras(toggleExtra(extras, key))} />
              <span className="v2-ex-box" aria-hidden="true"><Check size={15} strokeWidth={3} /></span>
              <span className="v2-ex-txt">
                {labels[key]}
                {key === "template" && templateTitle ? <small>{templateTitle}</small> : null}
              </span>
            </label>
          </li>
        ))}
      </ul>
      {note && <p className="v2-fine">{pick.addNote}</p>}
    </div>
  );
}
