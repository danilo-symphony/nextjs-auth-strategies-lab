import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { NextResponse } from "next/server";

// Short access TTL on purpose so you can watch it expire in the demo.
export const ACCESS_TTL_S = 60;
export const REFRESH_TTL_S = 7 * 24 * 60 * 60;
export const REFRESH_COOKIE = "jwt_refresh";
const ISSUER = "auth-strategies-lab";

function key() {
  const s = process.env.JWT_SECRET;
  if (!s) throw new Error("JWT_SECRET is not set (see .env.example)");
  return new TextEncoder().encode(s);
}

type Kind = "access" | "refresh";

export const signToken = (kind: Kind, user: { id: number; email: string }) =>
  new SignJWT({ email: user.email, typ: kind })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(user.id))
    .setIssuer(ISSUER)
    .setIssuedAt()
    .setExpirationTime(`${kind === "access" ? ACCESS_TTL_S : REFRESH_TTL_S}s`)
    .sign(key());

/** Verifies signature, expiry, issuer and token kind. Returns claims or null. No DB lookup. */
export async function verifyToken(token: string, kind: Kind) {
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"], issuer: ISSUER });
    if (payload.typ !== kind) return null; // a refresh token must not work as an access token
    return { id: Number(payload.sub), email: String(payload.email), exp: payload.exp! };
  } catch {
    return null;
  }
}

/** Access token goes in the JSON body (client keeps it in memory); refresh token goes in an HttpOnly cookie. */
export async function tokenResponse(user: { id: number; email: string }) {
  const res = NextResponse.json({ accessToken: await signToken("access", user), expiresIn: ACCESS_TTL_S });
  res.cookies.set(REFRESH_COOKIE, await signToken("refresh", user), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/api/jwt", // only sent to the JWT endpoints
    maxAge: REFRESH_TTL_S,
  });
  return res;
}

export const bearer = (req: Request) => {
  const h = req.headers.get("authorization") ?? "";
  return h.startsWith("Bearer ") ? h.slice(7) : null;
};
