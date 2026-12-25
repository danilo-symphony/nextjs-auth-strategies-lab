import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { findUser } from "./store";

export const SESSION_COOKIE = "passkey_session";
export const CHALLENGE_COOKIE = "passkey_challenge";

const key = () => {
  const s = process.env.JWT_SECRET;
  if (!s) throw new Error("JWT_SECRET is not set");
  return new TextEncoder().encode(s);
};

// relyingPartyId (WebAuthn "rpID") = the domain passkeys are bound to. A passkey made for "localhost" never works on another site (phishing-proof).
export function getRelyingParty(req: Request) {
  const u = new URL(req.url);
  return {
    relyingPartyId: process.env.PASSKEY_RP_ID ?? u.hostname,
    origin: process.env.PASSKEY_ORIGIN ?? u.origin,
    relyingPartyName: "Auth Strategies Lab",
  };
}

type Challenge = { challenge: string; kind: "register" | "login"; email?: string; webauthnId?: string; userId?: number };

const sign = (payload: object, exp: string) =>
  new SignJWT({ ...payload }).setProtectedHeader({ alg: "HS256" }).setExpirationTime(exp).sign(key());

const cookieOpts = (maxAge: number, path: string) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path,
  maxAge,
});

/** Challenge is kept in a signed 5-minute cookie between the "options" and "verify" calls. */
export async function challengeResponse(body: unknown, c: Challenge) {
  const res = NextResponse.json(body);
  res.cookies.set(CHALLENGE_COOKIE, await sign(c, "5m"), cookieOpts(300, "/api/passkey"));
  return res;
}

export async function readChallenge(kind: Challenge["kind"]) {
  const t = (await cookies()).get(CHALLENGE_COOKIE)?.value;
  if (!t) return null;
  try {
    const { payload } = await jwtVerify(t, key(), { algorithms: ["HS256"] });
    return payload.kind === kind ? (payload as unknown as Challenge) : null;
  } catch {
    return null;
  }
}

export async function sessionResponse(userId: number, body: unknown = { verified: true }) {
  const res = NextResponse.json(body);
  res.cookies.set(CHALLENGE_COOKIE, "", { path: "/api/passkey", maxAge: 0 }); // single use
  res.cookies.set(SESSION_COOKIE, await sign({ typ: "passkey-session", sub: String(userId) }, "1d"), cookieOpts(86400, "/"));
  return res;
}

export async function getUser() {
  const t = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!t) return null;
  try {
    const { payload } = await jwtVerify(t, key(), { algorithms: ["HS256"] });
    if (payload.typ !== "passkey-session") return null;
    return findUser(Number(payload.sub)) ?? null;
  } catch {
    return null;
  }
}
