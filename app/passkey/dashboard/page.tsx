import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/passkey/auth";
import { listCredentials } from "@/lib/passkey/store";
import { DashboardActions } from "./DashboardActions";

export default function Page() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-6 py-16">
      <Suspense fallback={<p className="text-sm text-zinc-500">Loading…</p>}>
        <Protected />
      </Suspense>
    </main>
  );
}

const fmt = (ms: number) => new Date(ms).toLocaleString();

async function Protected() {
  const user = await getUser();
  if (!user) redirect("/passkey");
  const creds = listCredentials(user.id);
  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Protected content (passkey)</h1>
        <DashboardActions part="logout" />
      </div>
      <p>Welcome, <b>{user.email}</b>. You got here without a password: your device proved it holds the private key.</p>

      <section className="rounded-xl border border-zinc-300 p-5 dark:border-zinc-700">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-medium">Your passkeys ({creds.length})</h2>
          <DashboardActions part="add" />
        </div>
        <ul className="space-y-3 text-sm">
          {creds.map((c) => (
            <li key={c.id} className="rounded-md bg-zinc-100 p-3 dark:bg-zinc-900">
              <p className="break-all font-mono text-xs">{c.id.slice(0, 32)}…</p>
              <p className="mt-1 text-zinc-600 dark:text-zinc-400">
                {c.device_type === "multiDevice" ? `Synced passkey${c.backed_up ? " (backed up)" : ""}` : "Device-bound"} · created {fmt(c.created_at)} · {c.last_used ? `last used ${fmt(c.last_used)}` : "not used to log in yet"} · counter {c.counter}
              </p>
              <p className="mt-1 break-all font-mono text-xs text-zinc-500">public key: {c.public_key.toString("hex").slice(0, 64)}…</p>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-zinc-500">This is everything the server stores: a credential ID and a public key. Nothing here can be used to log in as you.</p>
      </section>
    </>
  );
}
