import "server-only";
import { hash, verify } from "@node-rs/argon2";

const MIN_LENGTH = 8;

/** Returns an error message, or null if the password is acceptable. */
export const validatePassword = (pw: string) =>
  pw.length < MIN_LENGTH ? `Password must be at least ${MIN_LENGTH} characters.` : null;

// Argon2id with the library defaults (OWASP-aligned: 19 MiB, t=2, p=1).
export const hashPassword = (pw: string) => hash(pw);

// Verified against this when the email is unknown so response time doesn't reveal which emails exist.
let dummyHash: Promise<string> | undefined;
export async function verifyPassword(userHash: string | undefined, pw: string) {
  const h = userHash ?? (await (dummyHash ??= hash("dummy-password")));
  const ok = await verify(h, pw).catch(() => false);
  return ok && !!userHash;
}
