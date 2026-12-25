import "server-only";
import { cookies } from "next/headers";
import { signJwt, verifyJwt } from "@/lib/signing";
import { findUser } from "./store";

export const SESSION_COOKIE = "oauth_session";
export const ATTEMPT_COOKIE = "oauth_attempt";

export const githubConfigured = () => !!(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET);

export const redirectUri = (origin: string) => `${origin}/api/oauth/callback`;

/** Signed, short-lived cookie holding state + PKCE verifier between /login and /callback. */
export const signLoginAttempt = (data: { state: string; verifier: string }) =>
  signJwt(data, { expiresIn: "10m" });

export async function readLoginAttempt(token: string) {
  return (await verifyJwt(token)) as { state: string; verifier: string } | null;
}

/** Our own app session after GitHub has vouched for the user. GitHub's access token is discarded. */
export const signSession = (userId: number) =>
  signJwt({ typ: "oauth-session" }, { subject: String(userId), expiresIn: "1d" });

export async function getUser() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const payload = await verifyJwt(token);
  if (payload?.typ !== "oauth-session") return null;
  return findUser(Number(payload.sub)) ?? null;
}
