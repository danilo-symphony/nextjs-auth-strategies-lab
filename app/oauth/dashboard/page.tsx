import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/oauth/auth";
import { logout } from "@/lib/oauth/actions";

export default function Page() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-6 py-16">
      <Suspense fallback={<p className="text-sm text-zinc-500">Loading…</p>}>
        <Protected />
      </Suspense>
    </main>
  );
}

async function Protected() {
  const user = await getUser();
  if (!user) redirect("/oauth");
  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Protected content (OAuth)</h1>
        <form action={logout}>
          <button className="rounded-md border border-zinc-400 px-3 py-1.5 text-sm">Log out</button>
        </form>
      </div>
      <section className="flex items-center gap-4 rounded-xl border border-zinc-300 p-5 dark:border-zinc-700">
        {user.avatar_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={user.avatar_url} alt="" width={64} height={64} className="rounded-full" />
        )}
        <div>
          <p className="text-lg font-medium">{user.name ?? user.login}</p>
          <p className="text-sm text-zinc-500">@{user.login} · {user.email ?? "no public email"}</p>
        </div>
      </section>
      <section className="rounded-xl border border-zinc-300 p-5 text-sm dark:border-zinc-700">
        <h2 className="mb-2 font-medium">What GitHub told us</h2>
        <dl className="grid grid-cols-[10rem_1fr] gap-y-1">
          <dt className="text-zinc-500">GitHub user ID</dt><dd className="font-mono">{user.github_id}</dd>
          <dt className="text-zinc-500">First login</dt><dd>{new Date(user.created_at).toLocaleString()}</dd>
          <dt className="text-zinc-500">Last login</dt><dd>{new Date(user.last_login).toLocaleString()}</dd>
        </dl>
        <p className="mt-3 text-xs text-zinc-500">No password was ever stored or typed here. Identity was delegated to GitHub; this app only keeps the profile and its own signed session cookie.</p>
      </section>
    </>
  );
}
