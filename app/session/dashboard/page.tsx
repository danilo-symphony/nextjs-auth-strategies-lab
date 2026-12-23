import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session/auth";
import { listSessions } from "@/lib/session/store";
import { describeDevice } from "@/lib/session/device";
import { logout, revokeOtherSessions } from "@/lib/session/actions";
import { Explainer } from "@/components/Explainer";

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
  const session = await getSession();
  if (!session) redirect("/session"); // authoritative check, done in the page itself
  const { row, token } = session;
  const all = listSessions(row.user_id);

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Protected content (session)</h1>
        <form action={logout}>
          <button className="rounded-md border border-zinc-400 px-3 py-1.5 text-sm">Log out</button>
        </form>
      </div>
      <p>Welcome, <b>{row.email}</b>. This page is only visible with a valid server-side session.</p>

      <section className="rounded-xl border border-zinc-300 p-5 dark:border-zinc-700">
        <h2 className="mb-3 font-medium">Session inspector</h2>
        <dl className="grid grid-cols-[10rem_1fr] gap-y-1 text-sm">
          <dt className="text-zinc-500">Cookie value</dt><dd className="break-all font-mono">{token.slice(0, 12)}… (HttpOnly)</dd>
          <dt className="text-zinc-500">DB key (sha256)</dt><dd className="break-all font-mono">{row.id_hash.slice(0, 16)}…</dd>
          <dt className="text-zinc-500">Created</dt><dd>{fmt(row.created_at)}</dd>
          <dt className="text-zinc-500">Expires</dt><dd>{fmt(row.expires_at)}</dd>
        </dl>
      </section>

      <section className="rounded-xl border border-zinc-300 p-5 dark:border-zinc-700">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-medium">Your active sessions ({all.length})</h2>
          <form action={revokeOtherSessions}>
            <button type="submit" className="rounded-md border border-zinc-400 px-3 py-1.5 text-sm">Revoke all others</button>
          </form>
        </div>
        <ul className="space-y-1 text-sm">
          {all.map((s) => (
            <li key={s.id_hash} className="flex justify-between gap-4">
              <span className="truncate text-zinc-600 dark:text-zinc-400">
                {s.id_hash === row.id_hash && <b className="mr-1 text-green-600">this one ·</b>}
                {describeDevice(s.user_agent)}
              </span>
              <span className="shrink-0">{fmt(s.created_at)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-zinc-500">Log in from another browser, then click “Revoke all others”: that browser is logged out on its next request. That is the advantage of stateful sessions.</p>
      </section>

      <Explainer>
        <p>Open DevTools → Application → Cookies: <code>session_id</code> is <code>HttpOnly</code>, so JavaScript can’t read it.</p>
        <p>Inspect the DB: <code>sqlite3 data/lab.db &quot;select * from sessions&quot;</code>.</p>
      </Explainer>
    </>
  );
}
