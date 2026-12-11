"use client";

import { useActionState } from "react";
import { loginAction } from "@/lib/actions/admin";

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, {});
  return (
    <form action={action} className="mt-6 grid gap-4">
      {state.error && <p role="alert" className="border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{state.error}</p>}
      <div>
        <label htmlFor="email" className="field-label">E-mail</label>
        <input id="email" name="email" type="email" autoComplete="username" required className="field-input" />
      </div>
      <div>
        <label htmlFor="password" className="field-label">Şifrə</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="field-input" />
      </div>
      <button type="submit" disabled={pending} className="mt-2 h-11 bg-volt-500 font-medium text-white hover:bg-volt-600 disabled:opacity-60">
        {pending ? "Yoxlanılır..." : "Daxil ol"}
      </button>
    </form>
  );
}
