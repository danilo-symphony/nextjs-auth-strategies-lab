import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { findUser } from "./store";

export const SESSION_COOKIE = "oauth_session";
export const ATTEMPT_COOKIE = "oauth_attempt";

const key = () => {
  const s = process.env.JWT_SECRET;
  if (!s) throw new Error("JWT_SECRET is not set");
  return new TextEncoder().encode(s);
};

export const githubConfigured = () => !!(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET);

export const redirectUri = (origin: string) => `${origin}/api/oauth/callback`;

/** Signed, short-lived cookie holding state + PKCE verifier between /login and /callback. */
export const signLoginAttempt = (data: { state: string; verifier: string }) =>
  new SignJWT(data).setProtectedHeader({ alg: "HS256" }).setExpirationTime("10m").sign(key());

export async function readLoginAttempt(token: string) {
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"] });
    return payload as { state: string; verifier: string };
  } catch {
    return null;
  }
}

/** Our own app session after GitHub has vouched for the user. GitHub's access token is discarded. */
export const signSession = (userId: number) =>
  new SignJWT({ typ: "oauth-session" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(userId))
    .setExpirationTime("1d")
    .sign(key());

export async function getUser() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"] });
    if (payload.typ !== "oauth-session") return null;
    return findUser(Number(payload.sub)) ?? null;
  } catch {
    return null;
  }
}
