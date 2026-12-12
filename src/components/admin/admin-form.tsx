"use client";

import { useActionState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import type { AdminFormState } from "@/lib/admin/form-data";
import { AdminFormContext } from "./form-context";

export function AdminForm({
  action,
  children,
  submitLabel = "Yadda saxla",
  successMessage = "Dəyişikliklər yadda saxlanıldı.",
  className = "",
  footerExtra,
}: {
  action: (prev: AdminFormState, fd: FormData) => Promise<AdminFormState>;
  children: ReactNode;
  submitLabel?: string;
  successMessage?: string;
  className?: string;
  footerExtra?: ReactNode;
}) {
  const [state, formAction] = useActionState(action, {});
  return (
    <AdminFormContext.Provider value={state.fieldErrors ?? {}}>
      <form action={formAction} className={className} noValidate>
        {state.error && (
          <div role="alert" className="mb-6 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {state.error}
            {state.fieldErrors && (
              <ul className="mt-1 list-disc pl-5">
                {Object.values(state.fieldErrors).map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            )}
          </div>
        )}
        {state.ok && (
          <div role="status" className="mb-6 border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
            {successMessage}
          </div>
        )}
        {children}
        <div className="sticky bottom-0 z-10 mt-8 flex items-center justify-between gap-3 border-t border-steel-200 bg-steel-50/95 py-4 backdrop-blur">
          <div>{footerExtra}</div>
          <SubmitButton label={submitLabel} />
        </div>
      </form>
    </AdminFormContext.Provider>
  );
}

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="inline-flex h-11 items-center bg-volt-500 px-6 text-sm font-medium text-white hover:bg-volt-600 disabled:opacity-60">
      {pending ? "Saxlanılır..." : label}
    </button>
  );
}
