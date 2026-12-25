import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { SESSION_COOKIE, ATTEMPT_COOKIE, readLoginAttempt, redirectUri, signSession } from "@/lib/oauth/auth";
import { upsertUser } from "@/lib/oauth/store";

// Step 2: GitHub redirects back with ?code&state. Verify state, swap the code for a token (server to server), fetch the profile.
export async function GET(req: Request) {
  const url = new URL(req.url);
  const origin = url.origin;
  const fail = (msg: string) => {
    const res = NextResponse.redirect(`${origin}/oauth?error=${encodeURIComponent(msg)}`);
    res.cookies.set(ATTEMPT_COOKIE, "", { path: "/api/oauth", maxAge: 0 });
    return res;
  };

  if (url.searchParams.get("error")) return fail(url.searchParams.get("error_description") ?? "GitHub denied access.");

  const attempt = await readLoginAttempt((await cookies()).get(ATTEMPT_COOKIE)?.value ?? "");
  const code = url.searchParams.get("code");
  if (!attempt || !code || url.searchParams.get("state") !== attempt.state) return fail("Invalid or expired login attempt (state mismatch).");

  const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { accept: "application/json", "content-type": "application/json" },
    body: JSON.stringify({
      client_id: process.env.GITHUB_CLIENT_ID,
      client_secret: process.env.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: redirectUri(origin),
      code_verifier: attempt.verifier, // proves we're the party that started the flow
    }),
  });
  const token = await tokenRes.json().catch(() => ({}));
  if (!token.access_token) return fail(token.error_description ?? "Token exchange failed.");

  const gh = { authorization: `Bearer ${token.access_token}`, accept: "application/vnd.github+json", "user-agent": "auth-strategies-lab" };
  const profile = await (await fetch("https://api.github.com/user", { headers: gh })).json();
  if (!profile.id) return fail("Could not read GitHub profile.");

  let email: string | null = profile.email ?? null;
  if (!email) {
    const emails = await fetch("https://api.github.com/user/emails", { headers: gh }).then((r) => (r.ok ? r.json() : []));
    email = emails.find((e: { primary: boolean; verified: boolean; email: string }) => e.primary && e.verified)?.email ?? null;
  }

  const user = upsertUser({ github_id: profile.id, login: profile.login, name: profile.name ?? null, email, avatar_url: profile.avatar_url ?? null });

  const res = NextResponse.redirect(`${origin}/oauth/dashboard`);
  res.cookies.set(ATTEMPT_COOKIE, "", { path: "/api/oauth", maxAge: 0 });
  res.cookies.set(SESSION_COOKIE, await signSession(user.id), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 24 * 60 * 60,
  });
  return res;
}
