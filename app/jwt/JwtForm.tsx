"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { post } from "@/lib/jwt/client";

export function JwtForm() {
  const router = useRouter();
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);
  const input = "w-full rounded-md border border-zinc-300 bg-transparent px-3 py-2 dark:border-zinc-700";

  async function submit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const mode = (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value") ?? "login";
    setPending(true);
    setError(undefined);
    const r = await post(`/api/jwt/${mode}`, { email: f.get("email"), password: f.get("password") });
    setPending(false);
    if (!r.ok) return setError(r.data.error ?? "Something went wrong.");
    router.push("/jwt/dashboard");
  }

  return (
    <form onSubmit={submit} className="max-w-sm space-y-3 rounded-xl border border-zinc-300 p-5 dark:border-zinc-700">
      <input className={input} name="email" type="email" placeholder="Email" autoComplete="email" required />
      <input className={input} name="password" type="password" placeholder="Password (min 8)" autoComplete="current-password" required />
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-2">
        <button name="mode" value="login" disabled={pending} className="flex-1 rounded-md bg-zinc-900 py-2 text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900">Log in</button>
        <button name="mode" value="register" disabled={pending} className="flex-1 rounded-md border border-zinc-400 py-2 disabled:opacity-50">Register</button>
      </div>
    </form>
  );
}
