import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/passkey/auth";
import { Explainer } from "@/components/Explainer";
import { PasskeyForm } from "./PasskeyForm";

export default function Page() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-6 py-16">
      <Link href="/" className="text-sm text-zinc-500 hover:underline">← All strategies</Link>
      <h1 className="text-2xl font-semibold">Passkeys (WebAuthn)</h1>
      <p className="text-zinc-500">Passwordless · biometrics or device PIN</p>
      <Suspense fallback={<p className="text-sm text-zinc-500">Loading…</p>}>
        <Gate />
      </Suspense>
      <Explainer>
        <p><b>Create:</b> the server sends a random challenge. Your device creates a key pair, keeps the <b>private key</b> in its secure hardware (unlocked by Touch ID / Face ID / PIN), and returns the <b>public key</b>. Only the public key is stored.</p>
        <p><b>Log in:</b> the server sends a new challenge, your device signs it, and the server verifies the signature with the stored public key. A counter and the challenge prevent replays.</p>
        <p><b>No shared secret</b> exists to steal or phish: the passkey is bound to this site’s domain (<code>localhost</code>), so a lookalike site can’t use it.</p>
        <p>Use Chrome/Safari/Edge on <code>http://localhost:3000</code> (localhost counts as secure). Use the same host every time; <code>127.0.0.1</code> is a different domain.</p>
      </Explainer>
    </main>
  );
}

async function Gate() {
  if (await getUser()) redirect("/passkey/dashboard");
  return <PasskeyForm />;
}
