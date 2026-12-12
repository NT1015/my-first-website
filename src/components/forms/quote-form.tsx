"use client";

import { useActionState, useState } from "react";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { submitQuote } from "@/lib/actions/public";
import type { FormState } from "@/lib/validation";
import { Field } from "./field";

type Dict = {
  fields: Record<"fullName" | "company" | "email" | "phone" | "product" | "quantity" | "note", string>;
  placeholders: { product: string; note: string };
  submit: string;
  sending: string;
  successTitle: string;
  successText: string;
  newRequest: string;
  privacy: string;
};

type Option = { id: number; label: string };

export function QuoteForm({
  locale,
  dict,
  validation,
  products,
  defaultProductId,
  requiredLabel,
}: {
  locale: string;
  dict: Dict;
  validation: Record<string, string>;
  products: Option[];
  defaultProductId?: number;
  requiredLabel: string;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(submitQuote, { status: "idle" });
  const v = state.values ?? {};
  const err = (k: string) => (state.errors?.[k] ? validation[state.errors[k]] : undefined);
  const initialProduct = v.productId ? Number(v.productId) : defaultProductId;
  const [productId, setProductId] = useState<number | undefined>(initialProduct);
  const selectedLabel = products.find((p) => p.id === productId)?.label ?? "";

  if (state.status === "success") {
    return (
      <div className="border border-emerald-200 bg-emerald-50 p-8" role="status">
        <CheckCircle2 className="size-8 text-emerald-700" strokeWidth={1.5} aria-hidden />
        <h3 className="mt-4 text-xl font-semibold text-navy-900">{dict.successTitle}</h3>
        <p className="mt-2 text-steel-700">{dict.successText.replace("{id}", String(state.id ?? ""))}</p>
        <button
          type="button"
          className="mt-6 text-sm font-medium text-volt-600 hover:text-volt-700"
          onClick={() => window.location.reload()}
        >
          {dict.newRequest}
        </button>
      </div>
    );
  }

  const inputProps = (name: string) => ({
    id: `q-${name}`,
    name,
    "aria-invalid": err(name) ? true : undefined,
    "aria-describedby": err(name) ? `q-${name}-error` : undefined,
    className: "field-input",
  });

  return (
    <form action={action} noValidate className="grid gap-5 sm:grid-cols-2">
      <input type="hidden" name="locale" value={locale} />
      <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden">
        <label>
          Website <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {state.formError && (
        <div className="flex items-start gap-3 border border-red-200 bg-red-50 p-4 text-sm text-red-800 sm:col-span-2" role="alert">
          <AlertCircle className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} aria-hidden />
          {validation[state.formError]}
        </div>
      )}

      <Field id="q-fullName" label={dict.fields.fullName} required error={err("fullName")} requiredLabel={requiredLabel}>
        <input {...inputProps("fullName")} defaultValue={v.fullName} autoComplete="name" required maxLength={120} />
      </Field>
      <Field id="q-company" label={dict.fields.company} error={err("company")}>
        <input {...inputProps("company")} defaultValue={v.company} autoComplete="organization" maxLength={160} />
      </Field>
      <Field id="q-email" label={dict.fields.email} required error={err("email")} requiredLabel={requiredLabel}>
        <input {...inputProps("email")} type="email" defaultValue={v.email} autoComplete="email" required maxLength={160} />
      </Field>
      <Field id="q-phone" label={dict.fields.phone} required error={err("phone")} requiredLabel={requiredLabel}>
        <input {...inputProps("phone")} type="tel" defaultValue={v.phone} autoComplete="tel" required placeholder="+994 __ ___ __ __" />
      </Field>
      <Field id={products.length ? "q-productId" : "q-productName"} label={dict.fields.product} required error={err("productName")} requiredLabel={requiredLabel} className="sm:col-span-2">
        {products.length > 0 && (
          <select
            id="q-productId"
            name="productId"
            className="field-input"
            value={productId ?? ""}
            onChange={(e) => setProductId(e.target.value ? Number(e.target.value) : undefined)}
          >
            <option value="">{dict.placeholders.product}…</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        )}
        {selectedLabel ? (
          <input type="hidden" name="productName" value={selectedLabel} />
        ) : (
          <input
            {...inputProps("productName")}
            className={`field-input ${products.length ? "mt-2" : ""}`}
            aria-label={dict.fields.product}
            defaultValue={v.productName}
            placeholder={dict.placeholders.product}
            required
            maxLength={200}
          />
        )}
      </Field>
      <Field id="q-quantity" label={dict.fields.quantity} required error={err("quantity")} requiredLabel={requiredLabel}>
        <input {...inputProps("quantity")} type="number" inputMode="numeric" min={1} max={100000} step={1} defaultValue={v.quantity ?? "1"} required />
      </Field>
      <div className="hidden sm:block" />
      <Field id="q-note" label={dict.fields.note} error={err("note")} className="sm:col-span-2">
        <textarea {...inputProps("note")} rows={4} defaultValue={v.note} placeholder={dict.placeholders.note} maxLength={2000} />
      </Field>
      <div className="flex flex-col gap-4 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[0.8rem] text-steel-500">{dict.privacy}</p>
        <button type="submit" disabled={pending} className="inline-flex h-12 items-center justify-center bg-volt-500 px-7 font-medium text-white transition-colors hover:bg-volt-600 disabled:opacity-60">
          {pending ? dict.sending : dict.submit}
        </button>
      </div>
    </form>
  );
}
