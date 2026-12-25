import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getUser, githubConfigured } from "@/lib/oauth/auth";
import { Explainer } from "@/components/Explainer";

export default function Page({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-6 py-16">
      <Link href="/" className="text-sm text-zinc-500 hover:underline">← All strategies</Link>
      <h1 className="text-2xl font-semibold">Social OAuth 2.0</h1>
      <p className="text-zinc-500">Sign in with GitHub · authorization code flow + PKCE</p>
      <Suspense fallback={<p className="text-sm text-zinc-500">Loading…</p>}>
        <Body searchParams={searchParams} />
      </Suspense>
      <Explainer>
        <ol className="list-decimal space-y-1 pl-5">
          <li>Click the button → <code>/api/oauth/login</code> creates a random <code>state</code> and a PKCE <code>code_verifier</code> (kept in a signed HttpOnly cookie) and redirects to GitHub with <code>state</code> + <code>code_challenge</code>.</li>
          <li>You approve on github.com. We never see your GitHub password.</li>
          <li>GitHub redirects to <code>/api/oauth/callback?code=…&amp;state=…</code>. We check <code>state</code> (blocks CSRF).</li>
          <li>Server-to-server: we POST the <code>code</code> + <code>client_secret</code> + <code>code_verifier</code> to GitHub and receive an access token.</li>
          <li>We call the GitHub API for your profile, upsert a user keyed on the GitHub numeric ID, discard the GitHub token, and set our own signed session cookie.</li>
        </ol>
      </Explainer>
    </main>
  );
}

async function Body({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  if (await getUser()) redirect("/oauth/dashboard");

  if (!githubConfigured()) {
    return (
      <div className="space-y-3 rounded-xl border border-amber-500 p-5 text-sm">
        <h2 className="font-medium">GitHub OAuth App not configured</h2>
        <ol className="list-decimal space-y-1 pl-5">
          <li>Open <b>github.com/settings/developers</b> → OAuth Apps → New OAuth App.</li>
          <li>Homepage URL: <code>http://localhost:3000</code></li>
          <li>Authorization callback URL: <code>http://localhost:3000/api/oauth/callback</code></li>
          <li>Create it, then “Generate a new client secret”.</li>
          <li>Put both values in <code>.env.local</code> as <code>GITHUB_CLIENT_ID</code> and <code>GITHUB_CLIENT_SECRET</code>, then restart <code>npm run dev</code>.</li>
        </ol>
      </div>
    );
  }
  return (
    <div className="space-y-3">
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      {/* plain <a>: this is a redirecting route handler, not a page to prefetch */}
      <a href="/api/oauth/login" className="inline-block rounded-md bg-zinc-900 px-5 py-2.5 text-white dark:bg-zinc-100 dark:text-zinc-900">
        Sign in with GitHub
      </a>
    </div>
  );
}
