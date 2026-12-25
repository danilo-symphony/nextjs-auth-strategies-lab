"use client";

import { startAuthentication, startRegistration } from "@simplewebauthn/browser";
import { useRouter } from "next/navigation";
import { useState } from "react";

async function json(path: string, body?: unknown) {
  const res = await fetch(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body ?? {}) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "Request failed.");
  return data;
}

export function PasskeyForm() {
  const router = useRouter();
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);
  const input = "w-full rounded-md border border-zinc-300 bg-transparent px-3 py-2 dark:border-zinc-700";

  async function run(fn: () => Promise<void>) {
    setPending(true);
    setError(undefined);
    try {
      await fn();
      router.push("/passkey/dashboard");
    } catch (e) {
      const err = e as Error;
      setError(err.name === "NotAllowedError" ? "Cancelled or timed out." : err.message);
    } finally {
      setPending(false);
    }
  }

  const login = () =>
    run(async () => {
      const optionsJSON = await json("/api/passkey/login/options");
      await json("/api/passkey/login/verify", await startAuthentication({ optionsJSON }));
    });

  const register = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const email = new FormData(e.currentTarget).get("email");
    return run(async () => {
      const optionsJSON = await json("/api/passkey/register/options", { email });
      await json("/api/passkey/register/verify", await startRegistration({ optionsJSON }));
    });
  };

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="space-y-3 rounded-xl border border-zinc-300 p-5 dark:border-zinc-700">
        <h2 className="font-medium">Log in</h2>
        <p className="text-sm text-zinc-500">No email or password. Pick your passkey and confirm with Touch ID / Face ID / PIN.</p>
        <button onClick={login} disabled={pending} className="w-full rounded-md bg-zinc-900 py-2 text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900">
          Log in with passkey
        </button>
      </div>
      <form onSubmit={register} className="space-y-3 rounded-xl border border-zinc-300 p-5 dark:border-zinc-700">
        <h2 className="font-medium">Create account</h2>
        <input className={input} name="email" type="email" placeholder="Email (label only)" autoComplete="email" required />
        <button disabled={pending} className="w-full rounded-md border border-zinc-400 py-2 disabled:opacity-50">Create passkey</button>
      </form>
      {error && <p role="alert" className="text-sm text-red-600 sm:col-span-2">{error}</p>}
    </div>
  );
}
