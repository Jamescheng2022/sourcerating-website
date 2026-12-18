"use client";

import { useId, useState, type ReactNode } from "react";
import type { TemplateSlug } from "@/lib/studio/core";
import type { ExtDict } from "@/lib/studio/ext-i18n";
import { steelWeightTonnes } from "@/lib/studio/tool-math";

// One working calculator / configurator per demo template. Values are
// illustrative demo data (a real site shows the customer's own figures); the
// arithmetic is real so visitors can change inputs and see results update.
// Engineering designations, units and numbers are LTR-isolated so RTL pages
// never reorder them.

const n = (v: number, digits = 0) =>
  v.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });

function L({ children }: { children: ReactNode }) {
  return <bdi dir="ltr" className="dt-ltr">{children}</bdi>;
}

function Field({ label, children }: { label: string; children: (id: string) => ReactNode }) {
  const id = useId();
  return (
    <div className="dt-field">
      <label htmlFor={id}>{label}</label>
      {children(id)}
    </div>
  );
}

// The calculation always uses the effective value: clamped to [min, max] and,
// for counts (`integer`), rounded. The field never disagrees with it: values
// above the maximum or with decimals on a count snap in the field immediately;
// a value below the minimum may stay while typing (so "1" on the way to "12"
// is possible) but shows the effective value beside the field, and blur snaps.
function effective(raw: number, min: number, max: number, integer: boolean): number {
  const v = integer ? Math.round(raw) : raw;
  return Math.min(max, Math.max(min, v));
}

function Num({ id, value, set, min, max, step = 1, integer = false }: { id: string; value: number; set: (v: number) => void; min: number; max: number; step?: number; integer?: boolean }) {
  // Keep the typed text so the field can be cleared and retyped.
  const [text, setText] = useState(String(value));
  const typed = Number(text);
  const mismatch = text !== "" && Number.isFinite(typed) && typed !== value;
  return (
    <>
      <input
        id={id}
        type="number"
        inputMode={integer ? "numeric" : "decimal"}
        dir="ltr"
        value={text}
        min={min}
        max={max}
        step={integer ? 1 : step}
        aria-invalid={mismatch || undefined}
        onChange={(e) => {
          const raw = e.target.value;
          const v = Number(raw);
          if (raw === "" || !Number.isFinite(v)) {
            setText(raw);
            return;
          }
          const eff = effective(v, min, max, integer);
          set(eff);
          // Over the maximum, or a decimal typed into a count: show what is used.
          setText(v > max || (integer && v !== Math.round(v)) ? String(eff) : raw);
        }}
        onBlur={() => setText(String(value))}
      />
      {mismatch && <span className="dt-eff" role="status"><bdi dir="ltr">= {value}</bdi></span>}
    </>
  );
}

function Result({ items, wide = false }: { items: [ReactNode, ReactNode][]; wide?: boolean }) {
  return (
    <dl className={wide ? "dt-result dt-result-wide" : "dt-result"} aria-live="polite">
      {items.map(([k, v], i) => (
        <div key={i}><dt>{k}</dt><dd>{v}</dd></div>
      ))}
    </dl>
  );
}

const METHODS = [
  { key: "mTensile" as const, std: "ISO 6892-1", days: 3 },
  { key: "mHardness" as const, std: "ISO 6506-1", days: 2 },
  { key: "mChem" as const, std: "ASTM E1086", days: 2 },
  { key: "mUt" as const, std: "EN ISO 16810", days: 4 },
];

function TestPlanner({ ext }: { ext: ExtDict }) {
  const [m, setM] = useState(0);
  const [samples, setSamples] = useState(6);
  const method = METHODS[m];
  const days = method.days + Math.ceil(samples / 10);
  return (
    <>
      <div className="dt-seg" role="group" aria-label={ext.wMethod}>
        {METHODS.map((x, i) => (
          <button key={x.std} type="button" aria-pressed={i === m} onClick={() => setM(i)}>
            {ext[x.key]}<small><L>{x.std}</L></small>
          </button>
        ))}
      </div>
      <Field label={ext.wSamples}>{(id) => <Num id={id} value={samples} set={setSamples} min={1} max={200} integer />}</Field>
      <Result items={[[ext.wTurnaround, <><L>{days}</L> {ext.wDays}</>], [ext.wReports, <L key="r">{samples}</L>]]} />
    </>
  );
}

const MACHINES = [
  { model: "NF-V850", travel: "850 / 500 / 550 mm", rpm: 10000, kw: 11, table: "1000 × 500 mm" },
  { model: "NF-V1160", travel: "1100 / 600 / 600 mm", rpm: 12000, kw: 15, table: "1200 × 600 mm" },
  { model: "NF-H630", travel: "1050 / 900 / 1000 mm", rpm: 8000, kw: 22, table: "630 × 630 mm" },
];

function MachineConfigurator({ ext }: { ext: ExtDict }) {
  const [i, setI] = useState(0);
  const m = MACHINES[i];
  return (
    <>
      <div className="dt-seg" role="group" aria-label={ext.wModel}>
        {MACHINES.map((x, k) => (
          <button key={x.model} type="button" aria-pressed={k === i} onClick={() => setI(k)}><L>{x.model}</L></button>
        ))}
      </div>
      <Result
        wide
        items={[
          [ext.wModel, <L key="m">{m.model}</L>],
          [ext.wTravel, <L key="t">{m.travel}</L>],
          [ext.wSpindle, <L key="s">{n(m.rpm)} rpm</L>],
          [ext.wPower, <L key="p">{m.kw} kW</L>],
          [ext.wTable, <L key="b">{m.table}</L>],
        ]}
      />
    </>
  );
}

// Practical payloads: dense cargo is limited by weight, packaging by volume.
const CARGO_LIMITS = [
  { gp20: 21.7, hc40: 26.5 },
  { gp20: 21.7, hc40: 26.5 },
  { gp20: 8, hc40: 16 },
];

function ContainerLoad({ ext, cargo }: { ext: ExtDict; cargo: string[] }) {
  const [c, setC] = useState(0);
  const [tonnes, setTonnes] = useState(120);
  const lim = CARGO_LIMITS[c] ?? CARGO_LIMITS[0];
  return (
    <>
      <Field label={ext.wCargo}>
        {(id) => (
          <select id={id} value={c} onChange={(e) => setC(Number(e.target.value))}>
            {cargo.map((name, k) => <option key={name} value={k}>{name}</option>)}
          </select>
        )}
      </Field>
      <Field label={ext.wTonnes}>{(id) => <Num id={id} value={tonnes} set={setTonnes} min={1} max={5000} />}</Field>
      <Result
        items={[
          [<>{ext.wContainers} · <L>20&apos;GP</L></>, <L key="a">{Math.ceil(tonnes / lim.gp20)} × 20&apos;GP</L>],
          [<>{ext.wContainers} · <L>40&apos;HC</L></>, <L key="b">{Math.ceil(tonnes / lim.hc40)} × 40&apos;HC</L>],
        ]}
      />
    </>
  );
}

const PROFILES = [
  { name: "IPE 200", kgm: 22.4 },
  { name: "IPE 300", kgm: 42.2 },
  { name: "IPE 400", kgm: 66.3 },
  { name: "HEA 200", kgm: 42.3 },
  { name: "HEB 300", kgm: 117 },
  { name: "UC 254×254×73", kgm: 73.1 },
];

function SteelWeight({ ext }: { ext: ExtDict }) {
  const [p, setP] = useState(4);
  const [len, setLen] = useState(12);
  const [qty, setQty] = useState(20);
  const prof = PROFILES[p];
  const tonnes = steelWeightTonnes(prof.kgm, len, qty);
  return (
    <>
      <Field label={ext.wProfile}>
        {(id) => (
          <select id={id} value={p} onChange={(e) => setP(Number(e.target.value))} dir="ltr">
            {PROFILES.map((x, k) => <option key={x.name} value={k}>{x.name} · {x.kgm} kg/m</option>)}
          </select>
        )}
      </Field>
      <div className="dt-pair">
        <Field label={ext.wLength}>{(id) => <Num id={id} value={len} set={setLen} min={0.5} max={24} step={0.5} />}</Field>
        <Field label={ext.wQty}>{(id) => <Num id={id} value={qty} set={setQty} min={1} max={2000} integer />}</Field>
      </div>
      <Result items={[[ext.wTotal, <L key="t">{tonnes} t</L>], [ext.wProfile, <L key="p">{prof.name} · {prof.kgm} kg/m</L>]]} />
    </>
  );
}

// Indicative hollow-core depths by span (light office loading), one size up
// for heavy live load. Self-weights are typical catalogue values.
const SLABS = [
  { name: "HC200", max: 6, sw: 2.9 },
  { name: "HC265", max: 8, sw: 3.8 },
  { name: "HC320", max: 10.5, sw: 4.3 },
  { name: "HC400", max: 13, sw: 5.2 },
  { name: "HC500", max: 16, sw: 6.3 },
];

function SlabSelector({ ext }: { ext: ExtDict }) {
  const [span, setSpan] = useState(9);
  const [load, setLoad] = useState(3);
  let idx = SLABS.findIndex((s) => span <= s.max);
  if (idx < 0) idx = SLABS.length - 1;
  if (load > 5 && idx < SLABS.length - 1) idx += 1;
  const slab = SLABS[idx];
  return (
    <>
      <Field label={ext.wSpan}>{(id) => <input id={id} type="range" min={3} max={16} step={0.5} value={span} onChange={(e) => setSpan(Number(e.target.value))} />}</Field>
      <p className="dt-range"><L>{n(span, 1)} m</L></p>
      <div className="dt-seg" role="group" aria-label={ext.wLoad}>
        {[2, 3, 5, 7.5].map((v) => (
          <button key={v} type="button" aria-pressed={load === v} onClick={() => setLoad(v)}><L>{v} kN/m²</L></button>
        ))}
      </div>
      <Result items={[[ext.wRecommended, <L key="r">{slab.name}</L>], [ext.wSelfWeight, <L key="s">{slab.sw} kN/m²</L>]]} />
    </>
  );
}

const SCOPE_WEEKS = [1, 2, 3];

function EngagementPlanner({ ext, scopes }: { ext: ExtDict; scopes: string[] }) {
  const [s, setS] = useState(1);
  const [suppliers, setSuppliers] = useState(3);
  const weeks = (SCOPE_WEEKS[s] ?? 2) + Math.ceil(suppliers / 3);
  return (
    <>
      <div className="dt-seg" role="group" aria-label={ext.wScope}>
        {scopes.map((name, k) => (
          <button key={name} type="button" aria-pressed={k === s} onClick={() => setS(k)}>{name}</button>
        ))}
      </div>
      <Field label={ext.wSuppliers}>{(id) => <Num id={id} value={suppliers} set={setSuppliers} min={1} max={30} integer />}</Field>
      <Result items={[[ext.wTurnaround, <><L>{weeks}</L> {ext.wWeeks}</>], [ext.wSiteDays, <L key="d">{suppliers * (s === 0 ? 1 : 2)}</L>]]} />
    </>
  );
}

export function DemoTool({ slug, ext, title, products }: { slug: TemplateSlug; ext: ExtDict; title: string; products: string[] }) {
  let body: ReactNode;
  switch (slug) {
    case "engineering-testing": body = <TestPlanner ext={ext} />; break;
    case "industrial-equipment": body = <MachineConfigurator ext={ext} />; break;
    case "trading": body = <ContainerLoad ext={ext} cargo={products} />; break;
    case "construction-steel": body = <SteelWeight ext={ext} />; break;
    case "building-materials-precast": body = <SlabSelector ext={ext} />; break;
    default: body = <EngagementPlanner ext={ext} scopes={products} />;
  }
  return (
    <section id="tool" className="dt" aria-label={title}>
      <h2 className="dt-title">{title}</h2>
      <div className="dt-body">{body}</div>
      <p className="dt-note">{ext.wDemo}</p>
    </section>
  );
}
