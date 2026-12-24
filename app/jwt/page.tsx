import Link from "next/link";
import { Explainer } from "@/components/Explainer";
import { JwtForm } from "./JwtForm";

export default function Page() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-6 py-16">
      <Link href="/" className="text-sm text-zinc-500 hover:underline">← All strategies</Link>
      <h1 className="text-2xl font-semibold">Stateless JWT</h1>
      <p className="text-zinc-500">Email + password · signed tokens · nothing stored per login</p>
      <JwtForm />
      <Explainer>
        <p><b>Login</b> returns two signed JWTs (HS256): a <b>60-second access token</b> (kept in JS memory, sent as <code>Authorization: Bearer</code>) and a <b>7-day refresh token</b> (HttpOnly, SameSite=Strict cookie, only sent to <code>/api/jwt/*</code>).</p>
        <p>The API verifies the signature and expiry. There is <b>no session table</b>. Passwords are still Argon2-hashed in <code>jwt_users</code>.</p>
        <p>Trade-off: the server can’t revoke a token it didn’t store. Try it on the dashboard.</p>
      </Explainer>
    </main>
  );
}
