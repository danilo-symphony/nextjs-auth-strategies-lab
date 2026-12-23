"use client";

import { useActionState } from "react";
import type { FormState } from "@/lib/session/actions";

export function AuthForm({
  action,
  label,
  autoComplete,
}: Readonly<{
  action: (s: FormState, f: FormData) => Promise<FormState>;
  label: string;
  autoComplete: string;
}>) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const input = "w-full rounded-md border border-zinc-300 bg-transparent px-3 py-2 dark:border-zinc-700";
  return (
    <form action={formAction} className="space-y-3 rounded-xl border border-zinc-300 p-5 dark:border-zinc-700">
      <h2 className="font-medium">{label}</h2>
      <input className={input} name="email" type="email" placeholder="Email" autoComplete="email" required />
      <input className={input} name="password" type="password" placeholder="Password (min 8)" autoComplete={autoComplete} required />
      {state?.error && <p role="alert" className="text-sm text-red-600">{state.error}</p>}
      <button type="submit" disabled={pending} className="w-full rounded-md bg-zinc-900 py-2 text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900">
        {pending ? "…" : label}
      </button>
    </form>
  );
}
