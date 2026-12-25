import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { generateRegistrationOptions } from "@simplewebauthn/server";
import { challengeResponse, getUser, getRelyingParty } from "@/lib/passkey/auth";
import { findUserByEmail, listCredentials } from "@/lib/passkey/store";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Logged out: start creating a NEW account. Logged in: add another passkey to the current account.
export async function POST(req: Request) {
  const { relyingPartyId, relyingPartyName } = getRelyingParty(req);
  const current = await getUser();
  let email: string, webauthnId: string, exclude: { id: string }[] = [];

  if (current) {
    email = current.email;
    webauthnId = current.webauthn_id;
    exclude = listCredentials(current.id).map((c) => ({ id: c.id }));
  } else {
    const body = await req.json().catch(() => ({}));
    email = String(body.email ?? "").trim().toLowerCase();
    if (!EMAIL_RE.test(email)) return NextResponse.json({ error: "Enter a valid email." }, { status: 400 });
    if (findUserByEmail(email)) return NextResponse.json({ error: "That email already has an account. Log in with its passkey." }, { status: 409 });
    webauthnId = randomBytes(32).toString("base64url");
  }

  const options = await generateRegistrationOptions({
    rpName: relyingPartyName,
    rpID: relyingPartyId,
    userName: email,
    userID: new Uint8Array(Buffer.from(webauthnId, "base64url")),
    excludeCredentials: exclude, // stops registering the same authenticator twice
    authenticatorSelection: { residentKey: "required", userVerification: "required" }, // discoverable + biometric/PIN
  });
  return challengeResponse(options, { challenge: options.challenge, kind: "register", email, webauthnId, userId: current?.id });
}
