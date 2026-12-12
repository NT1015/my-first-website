"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { submitContact } from "@/lib/actions/public";
import type { FormState } from "@/lib/validation";
import { Field } from "./field";

type Dict = {
  fields: Record<"fullName" | "email" | "phone" | "subject" | "message", string>;
  submit: string;
  success: string;
  sending: string;
};

export function ContactForm({ locale, dict, validation, requiredLabel }: { locale: string; dict: Dict; validation: Record<string, string>; requiredLabel: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(submitContact, { status: "idle" });
  const v = state.values ?? {};
  const err = (k: string) => (state.errors?.[k] ? validation[state.errors[k]] : undefined);
  const props = (name: string) => ({
    id: `c-${name}`,
    name,
    "aria-invalid": err(name) ? true : undefined,
    "aria-describedby": err(name) ? `c-${name}-error` : undefined,
    className: "field-input",
  });

  if (state.status === "success") {
    return (
      <div className="flex items-start gap-3 border border-emerald-200 bg-emerald-50 p-6 text-emerald-900" role="status">
        <CheckCircle2 className="size-5 shrink-0" strokeWidth={1.75} aria-hidden />
        {dict.success}
      </div>
    );
  }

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
      <Field id="c-fullName" label={dict.fields.fullName} required error={err("fullName")} requiredLabel={requiredLabel}>
        <input {...props("fullName")} defaultValue={v.fullName} autoComplete="name" required maxLength={120} />
      </Field>
      <Field id="c-email" label={dict.fields.email} required error={err("email")} requiredLabel={requiredLabel}>
        <input {...props("email")} type="email" defaultValue={v.email} autoComplete="email" required maxLength={160} />
      </Field>
      <Field id="c-phone" label={dict.fields.phone} error={err("phone")}>
        <input {...props("phone")} type="tel" defaultValue={v.phone} autoComplete="tel" />
      </Field>
      <Field id="c-subject" label={dict.fields.subject} required error={err("subject")} requiredLabel={requiredLabel}>
        <input {...props("subject")} defaultValue={v.subject} required maxLength={200} />
      </Field>
      <Field id="c-message" label={dict.fields.message} required error={err("message")} requiredLabel={requiredLabel} className="sm:col-span-2">
        <textarea {...props("message")} rows={6} defaultValue={v.message} required maxLength={4000} />
      </Field>
      <div className="sm:col-span-2">
        <button type="submit" disabled={pending} className="inline-flex h-12 items-center justify-center bg-volt-500 px-7 font-medium text-white transition-colors hover:bg-volt-600 disabled:opacity-60">
          {pending ? dict.sending : dict.submit}
        </button>
      </div>
    </form>
  );
}
