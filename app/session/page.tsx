import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session/auth";
import { login, register } from "@/lib/session/actions";
import { AuthForm } from "./AuthForm";
import { Explainer } from "@/components/Explainer";

export default function Page() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-6 py-16">
      <Link href="/" className="text-sm text-zinc-500 hover:underline">← All strategies</Link>
      <h1 className="text-2xl font-semibold">Stateful session</h1>
      <p className="text-zinc-500">Email + password · Argon2 · server-side sessions</p>
      <Suspense fallback={<p className="text-sm text-zinc-500">Loading…</p>}>
        <Forms />
      </Suspense>
      <Explainer>
        <p><b>Register:</b> password is hashed with Argon2id; only the hash is stored.</p>
        <p><b>Login:</b> a random 256-bit token is set in an <code>HttpOnly; SameSite=Lax</code> cookie. The DB stores only its SHA-256 hash plus expiry.</p>
        <p><b>Each request:</b> the cookie is looked up in the <code>sessions</code> table. Delete the row and the user is logged out instantly.</p>
      </Explainer>
    </main>
  );
}

async function Forms() {
  if (await getSession()) redirect("/session/dashboard");
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <AuthForm action={login} label="Log in" autoComplete="current-password" />
      <AuthForm action={register} label="Register" autoComplete="new-password" />
    </div>
  );
}
