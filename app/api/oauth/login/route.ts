import { NextResponse } from "next/server";
import { createHash, randomBytes } from "node:crypto";
import { cookieOptions } from "@/lib/cookies";
import { ATTEMPT_COOKIE, githubConfigured, redirectUri, signLoginAttempt } from "@/lib/oauth/auth";

// Step 1: send the user to GitHub with a CSRF `state` and a PKCE challenge.
export async function GET(req: Request) {
  const origin = new URL(req.url).origin;
  if (!githubConfigured()) return NextResponse.redirect(`${origin}/oauth`);

  const state = randomBytes(16).toString("base64url");
  const verifier = randomBytes(32).toString("base64url");
  const challenge = createHash("sha256").update(verifier).digest("base64url");

  const url = new URL("https://github.com/login/oauth/authorize");
  url.search = new URLSearchParams({
    client_id: process.env.GITHUB_CLIENT_ID!,
    redirect_uri: redirectUri(origin),
    scope: "read:user user:email",
    state,
    code_challenge: challenge,
    code_challenge_method: "S256",
  }).toString();

  const res = NextResponse.redirect(url);
  res.cookies.set(ATTEMPT_COOKIE, await signLoginAttempt({ state, verifier }), // SameSite must be Lax: the callback is a cross-site top-level redirect from github.com
    cookieOptions({ maxAge: 600, path: "/api/oauth" }));
  return res;
}
