import "server-only";
import { cookies, headers } from "next/headers";
import { io } from "next/cache";
import { createHash, randomBytes } from "node:crypto";
import { hash, verify } from "@node-rs/argon2";
import * as store from "./store";

export const COOKIE = "session_id";
const TTL_MS = 5 * 60 * 1000; // 5 minutes

// Argon2id with the library defaults (OWASP-aligned: 19 MiB, t=2, p=1).
export const hashPassword = (pw: string) => hash(pw);

// Verified against this when the email is unknown so response time doesn't reveal which emails exist.
let dummyHash: Promise<string> | undefined;
export async function verifyPassword(userHash: string | undefined, pw: string) {
  const h = userHash ?? (await (dummyHash ??= hash("dummy-password")));
  const ok = await verify(h, pw).catch(() => false);
  return ok && !!userHash;
}

const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

export async function createSession(userId: number) {
  // 256 random bits. Only its hash is stored, so a DB leak doesn't leak usable cookies.
  const token = randomBytes(32).toString("base64url");
  const now = Date.now();
  store.insertSession({
    id_hash: sha256(token),
    user_id: userId,
    created_at: now,
    expires_at: now + TTL_MS,
    user_agent: (await headers()).get("user-agent"),
  });
  (await cookies()).set(COOKIE, token, {
    httpOnly: true, // JS can't read it (XSS-safe)
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax", // CSRF mitigation
    path: "/",
    maxAge: TTL_MS / 1000,
  });
}

/** Returns the current session + user, or null. Every call hits the DB (that's what "stateful" means). */
export async function getSession() {
  await io(); // expiry check reads the clock, so opt this out of prerendering (request time only)
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const idHash = sha256(token);
  const row = store.findSessionWithUser(idHash);
  if (!row) return null;
  if (row.expires_at < Date.now()) {
    store.deleteSession(idHash);
    return null;
  }
  return { token, row };
}

export async function destroySession() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (token) store.deleteSession(sha256(token));
  (await cookies()).delete(COOKIE);
}
