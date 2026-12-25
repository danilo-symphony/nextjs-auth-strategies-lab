import "server-only";
import { NextResponse } from "next/server";
import { cookieOptions } from "@/lib/cookies";
import { signJwt, verifyJwt } from "@/lib/signing";

// Short access TTL on purpose so you can watch it expire in the demo.
export const ACCESS_TTL_S = 60;
export const REFRESH_TTL_S = 7 * 24 * 60 * 60;
export const REFRESH_COOKIE = "jwt_refresh";
const ISSUER = "auth-strategies-lab";

type Kind = "access" | "refresh";

export const signToken = (kind: Kind, user: { id: number; email: string }) =>
  signJwt(
    { email: user.email, typ: kind },
    { subject: String(user.id), issuer: ISSUER, expiresIn: `${kind === "access" ? ACCESS_TTL_S : REFRESH_TTL_S}s` },
  );

/** Verifies signature, expiry, issuer and token kind. Returns claims or null. No DB lookup. */
export async function verifyToken(token: string, kind: Kind) {
  const payload = await verifyJwt(token, { issuer: ISSUER });
  if (!payload || payload.typ !== kind) return null; // a refresh token must not work as an access token
  return { id: Number(payload.sub), email: String(payload.email), exp: payload.exp! };
}

/** Access token goes in the JSON body (client keeps it in memory); refresh token goes in an HttpOnly cookie. */
export async function tokenResponse(user: { id: number; email: string }) {
  const res = NextResponse.json({ accessToken: await signToken("access", user), expiresIn: ACCESS_TTL_S });
  res.cookies.set(REFRESH_COOKIE, await signToken("refresh", user), cookieOptions({
    maxAge: REFRESH_TTL_S,
    sameSite: "strict",
    path: "/api/jwt", // only sent to the JWT endpoints
  }));
  return res;
}

export const bearer = (req: Request) => {
  const h = req.headers.get("authorization") ?? "";
  return h.startsWith("Bearer ") ? h.slice(7) : null;
};
