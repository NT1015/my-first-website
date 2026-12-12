"use client";

import { useState, type ReactNode } from "react";
import type { Localized } from "@/db/schema";
import { useFieldError } from "./form-context";

const LANGS = [
  { code: "az", label: "AZ" },
  { code: "ru", label: "RU" },
  { code: "en", label: "EN" },
] as const;

export function FieldShell({ label, name, hint, children, required }: { label: string; name: string; hint?: string; children: ReactNode; required?: boolean }) {
  const error = useFieldError(name);
  return (
    <div>
      <label className="field-label" htmlFor={`f-${name}`}>
        {label}
        {required && <span className="ml-1 text-volt-600">*</span>}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-steel-500">{hint}</p>}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}

export function TextField({
  label,
  name,
  defaultValue,
  hint,
  required,
  type = "text",
  placeholder,
  step,
  autoComplete,
}: {
  label: string;
  name: string;
  defaultValue?: string | number | null;
  hint?: string;
  required?: boolean;
  type?: string;
  placeholder?: string;
  step?: string;
  autoComplete?: string;
}) {
  const error = useFieldError(name);
  return (
    <FieldShell label={label} name={name} hint={hint} required={required}>
      <input
        id={`f-${name}`}
        name={name}
        type={type}
        step={step}
        autoComplete={autoComplete}
        defaultValue={defaultValue ?? ""}
        placeholder={placeholder}
        aria-invalid={error ? true : undefined}
        className="field-input"
      />
    </FieldShell>
  );
}

export function TextArea({ label, name, defaultValue, rows = 4, hint }: { label: string; name: string; defaultValue?: string | null; rows?: number; hint?: string }) {
  return (
    <FieldShell label={label} name={name} hint={hint}>
      <textarea id={`f-${name}`} name={name} rows={rows} defaultValue={defaultValue ?? ""} className="field-input" />
    </FieldShell>
  );
}

export function SelectField({ label, name, defaultValue, options, required, hint }: { label: string; name: string; defaultValue?: string | number | null; options: { value: string | number; label: string }[]; required?: boolean; hint?: string }) {
  return (
    <FieldShell label={label} name={name} required={required} hint={hint}>
      <select id={`f-${name}`} name={name} defaultValue={defaultValue ?? ""} className="field-input">
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}

export function Checkbox({ label, name, defaultChecked, hint }: { label: string; name: string; defaultChecked?: boolean; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 border border-steel-200 bg-white px-4 py-3">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="mt-0.5 size-4 accent-volt-500" />
      <span>
        <span className="block text-sm font-medium text-steel-800">{label}</span>
        {hint && <span className="mt-0.5 block text-xs text-steel-500">{hint}</span>}
      </span>
    </label>
  );
}

/** One field in three languages, with tabs. All three inputs stay in the form. */
export function LocalizedField({
  label,
  name,
  value,
  multiline,
  rows = 4,
  required,
  hint,
}: {
  label: string;
  name: string;
  value?: Localized | null;
  multiline?: boolean;
  rows?: number;
  required?: boolean;
  hint?: string;
}) {
  const [tab, setTab] = useState<(typeof LANGS)[number]["code"]>("az");
  const error = useFieldError(name);
  return (
    <div>
      <div className="mb-1.5 flex items-end justify-between gap-3">
        <span className="field-label mb-0">
          {label}
          {required && <span className="ml-1 text-volt-600">*</span>}
        </span>
        <div role="tablist" aria-label={label} className="flex border border-steel-200">
          {LANGS.map((l) => {
            const filled = !!value?.[l.code];
            return (
              <button
                key={l.code}
                type="button"
                role="tab"
                aria-selected={tab === l.code}
                onClick={() => setTab(l.code)}
                className={`px-2.5 py-1 font-mono text-[0.7rem] font-medium ${tab === l.code ? "bg-navy-900 text-white" : "bg-white text-steel-600 hover:text-navy-900"}`}
              >
                {l.label}
                {!filled && value && <span className="ml-1 text-amber-500" title="Boşdur">•</span>}
              </button>
            );
          })}
        </div>
      </div>
      {LANGS.map((l) => {
        const props = {
          name: `${name}.${l.code}`,
          defaultValue: value?.[l.code] ?? "",
          className: "field-input",
          hidden: tab !== l.code,
          "aria-label": `${label} (${l.label})`,
          lang: l.code,
          "aria-invalid": error && l.code === "az" ? true : undefined,
        };
        return multiline ? <textarea key={l.code} rows={rows} {...props} /> : <input key={l.code} type="text" {...props} />;
      })}
      {hint && !error && <p className="mt-1 text-xs text-steel-500">{hint}</p>}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}

/** A list of localized items edited as one-item-per-line text, per language. */
export function LocalizedLinesField({ label, name, value, hint }: { label: string; name: string; value: Localized[]; hint?: string }) {
  const joined = (l: "az" | "ru" | "en") => value.map((v) => v[l]).join("\n");
  return (
    <LocalizedField
      label={label}
      name={name}
      multiline
      rows={5}
      value={{ az: joined("az"), ru: joined("ru"), en: joined("en") }}
      hint={hint ?? "Hər sətir bir element. Dillərdə sətirlərin sırası eyni olmalıdır."}
    />
  );
}

export function FormSection({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="grid gap-6 border-b border-steel-200 py-8 first:pt-0 lg:grid-cols-[240px_1fr]">
      <div>
        <h2 className="text-[0.95rem] font-semibold">{title}</h2>
        {description && <p className="mt-1 text-sm text-steel-500">{description}</p>}
      </div>
      <div className="grid min-w-0 gap-5">{children}</div>
    </section>
  );
}
