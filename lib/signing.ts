import "server-only";
import { SignJWT, jwtVerify, type JWTPayload } from "jose";

// One HS256 signing key (JWT_SECRET) shared by every JWT in the lab.
function key() {
  const s = process.env.JWT_SECRET;
  if (!s) throw new Error("JWT_SECRET is not set (see .env.example)");
  return new TextEncoder().encode(s);
}

export function signJwt(
  claims: JWTPayload,
  opts: { expiresIn: string | number; subject?: string; issuer?: string },
) {
  const jwt = new SignJWT(claims).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime(opts.expiresIn);
  if (opts.subject) jwt.setSubject(opts.subject);
  if (opts.issuer) jwt.setIssuer(opts.issuer);
  return jwt.sign(key());
}

/** Verifies signature + expiry (+ issuer if given). Returns the payload, or null if invalid. */
export async function verifyJwt(token: string, opts: { issuer?: string } = {}) {
  try {
    return (await jwtVerify(token, key(), { algorithms: ["HS256"], issuer: opts.issuer })).payload;
  } catch {
    return null;
  }
}
