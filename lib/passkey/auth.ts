import "server-only";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { cookieOptions } from "@/lib/cookies";
import { signJwt, verifyJwt } from "@/lib/signing";
import { findUser } from "./store";

export const SESSION_COOKIE = "passkey_session";
export const CHALLENGE_COOKIE = "passkey_challenge";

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

/** Challenge is kept in a signed 5-minute cookie between the "options" and "verify" calls. */
export async function challengeResponse(body: unknown, c: Challenge) {
  const res = NextResponse.json(body);
  res.cookies.set(CHALLENGE_COOKIE, await signJwt(c, { expiresIn: "5m" }), cookieOptions({ maxAge: 300, path: "/api/passkey" }));
  return res;
}

export async function readChallenge(kind: Challenge["kind"]) {
  const t = (await cookies()).get(CHALLENGE_COOKIE)?.value;
  if (!t) return null;
  const payload = await verifyJwt(t);
  return payload?.kind === kind ? (payload as unknown as Challenge) : null;
}

export async function sessionResponse(userId: number, body: unknown = { verified: true }) {
  const res = NextResponse.json(body);
  res.cookies.set(CHALLENGE_COOKIE, "", { path: "/api/passkey", maxAge: 0 }); // single use
  res.cookies.set(SESSION_COOKIE, await signJwt({ typ: "passkey-session" }, { subject: String(userId), expiresIn: "1d" }), cookieOptions({ maxAge: 86400 }));
  return res;
}

export async function getUser() {
  const t = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!t) return null;
  const payload = await verifyJwt(t);
  if (payload?.typ !== "passkey-session") return null;
  return findUser(Number(payload.sub)) ?? null;
}
