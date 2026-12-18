"use client";

import { useCallback, useState, useSyncExternalStore, type FormEvent } from "react";
import { CircleCheck, Send } from "lucide-react";
import type { ContactCopy } from "@/lib/studio/demo-contact-i18n";
import { readCompany } from "./DemoCompany";

// The enquiry form of a sample site. It runs entirely in the page: required fields are checked,
// the confirmation replaces the form, and nothing is requested or stored. `method="dialog"` keeps
// the browser from navigating or sending the values if the button is used before the script loads.
const EMPTY = { name: "", company: "", email: "", interest: "", specs: "" };
type Field = keyof typeof EMPTY;
const REQUIRED: Field[] = ["name", "company", "email", "specs"];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const noop = () => () => {};

export function DemoContactForm({ copy, groups }: { copy: ContactCopy; groups: { label: string; options: string[] }[] }) {
  const [typed, setValues] = useState(EMPTY);
  // Until the visitor edits it, the company field holds the name they typed in the gallery.
  const stored = useSyncExternalStore(noop, readCompany, () => "");
  const [companyEdited, setCompanyEdited] = useState(false);
  const values = { ...typed, company: companyEdited ? typed.company : stored };
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [done, setDone] = useState(false);
  const focusOnMount = useCallback((el: HTMLElement | null) => el?.focus(), []);

  function set(field: Field, value: string) {
    if (field === "company") setCompanyEdited(true);
    setValues((v) => ({ ...v, [field]: value }));
    setErrors((e) => (e[field] ? { ...e, [field]: undefined } : e));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found: Partial<Record<Field, string>> = {};
    for (const field of REQUIRED) {
      if (!values[field].trim()) found[field] = copy.errRequired;
    }
    if (!found.email && !EMAIL.test(values.email.trim())) found.email = copy.errEmail;
    setErrors(found);
    const first = REQUIRED.find((field) => found[field]);
    if (first) {
      event.currentTarget.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
      return;
    }
    setValues(EMPTY);
    setCompanyEdited(false);
    setDone(true);
  }

  if (done) {
    return (
      <div className="cf cf-done" role="status" data-demo-form-done="">
        <CircleCheck size={30} aria-hidden="true" />
        <h2 tabIndex={-1} ref={focusOnMount}>{copy.successTitle}</h2>
        <p>{copy.successBody}</p>
        <button type="button" className="cf-submit" onClick={() => setDone(false)}>{copy.reset}</button>
      </div>
    );
  }

  const text = (field: "name" | "company" | "email", label: string, autoComplete: string) => (
    <label className="cf-field">
      <span>{label}</span>
      <input
        data-field={field}
        type={field === "email" ? "email" : "text"}
        dir={field === "email" ? "ltr" : values[field] ? "auto" : undefined}
        autoComplete={autoComplete}
        maxLength={120}
        required
        value={values[field]}
        aria-invalid={errors[field] ? true : undefined}
        onChange={(e) => set(field, e.target.value)}
      />
      {errors[field] && <em role="alert">{errors[field]}</em>}
    </label>
  );

  return (
    <form className="cf" method="dialog" noValidate onSubmit={submit} data-demo-form="" aria-label={copy.formTitle}>
      <h2>{copy.formTitle}</h2>
      <div className="cf-grid">
        {text("name", copy.name, "name")}
        {text("company", copy.company, "organization")}
        {text("email", copy.email, "email")}
        <label className="cf-field">
          <span>{copy.interest}</span>
          <select value={values.interest} onChange={(e) => set("interest", e.target.value)}>
            <option value="">{copy.interestAny}</option>
            {groups.map((group) => (
              <optgroup key={group.label} label={group.label}>
                {group.options.map((option) => <option key={option} value={option}>{option}</option>)}
              </optgroup>
            ))}
          </select>
        </label>
        <label className="cf-field cf-wide">
          <span>{copy.specs}</span>
          <textarea
            data-field="specs"
            rows={4}
            dir={values.specs ? "auto" : undefined}
            maxLength={2000}
            required
            placeholder={copy.specsHint}
            value={values.specs}
            aria-invalid={errors.specs ? true : undefined}
            onChange={(e) => set("specs", e.target.value)}
          />
          {errors.specs && <em role="alert">{errors.specs}</em>}
        </label>
      </div>
      <button type="submit" className="cf-submit">
        {copy.submit} <Send size={16} aria-hidden="true" className="mx-arrow" />
      </button>
      <p className="cf-note">{copy.sampleNote}</p>
    </form>
  );
}
