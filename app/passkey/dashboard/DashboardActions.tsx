"use client";

import { startRegistration } from "@simplewebauthn/browser";
import { useRouter } from "next/navigation";
import { useState } from "react";

const btn = "rounded-md border border-zinc-400 px-3 py-1.5 text-sm";

export function DashboardActions({ part }: { part: "logout" | "add" }) {
  const router = useRouter();
  const [error, setError] = useState<string>();

  async function post(path: string, body?: unknown) {
    const res = await fetch(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body ?? {}) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error ?? "Request failed.");
    return data;
  }

  if (part === "logout") {
    return (
      <button className={btn} onClick={async () => { await post("/api/passkey/logout"); router.push("/passkey"); }}>
        Log out
      </button>
    );
  }
  return (
    <div className="text-right">
      <button
        className={btn}
        onClick={async () => {
          setError(undefined);
          try {
            const optionsJSON = await post("/api/passkey/register/options");
            await post("/api/passkey/register/verify", await startRegistration({ optionsJSON }));
            router.refresh();
          } catch (e) {
            const err = e as Error;
            setError(err.name === "InvalidStateError" ? "This device already has a passkey for this account." : err.name === "NotAllowedError" ? "Cancelled." : err.message);
          }
        }}
      >
        Add another passkey
      </button>
      {error && <p role="alert" className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
