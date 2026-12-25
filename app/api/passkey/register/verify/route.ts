import { NextResponse } from "next/server";
import { verifyRegistrationResponse } from "@simplewebauthn/server";
import { readChallenge, getRelyingParty, sessionResponse } from "@/lib/passkey/auth";
import { findUserByEmail, insertCredential, insertUser } from "@/lib/passkey/store";

export async function POST(req: Request) {
  const ch = await readChallenge("register");
  if (!ch || !ch.email || !ch.webauthnId) return NextResponse.json({ error: "Challenge expired. Try again." }, { status: 400 });
  const { relyingPartyId, origin } = getRelyingParty(req);

  let v;
  try {
    v = await verifyRegistrationResponse({
      response: await req.json(),
      expectedChallenge: ch.challenge,
      expectedOrigin: origin,
      expectedRPID: relyingPartyId,
      requireUserVerification: true,
    });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
  if (!v.verified) return NextResponse.json({ error: "Verification failed." }, { status: 400 });

  const { credential, credentialDeviceType, credentialBackedUp } = v.registrationInfo;
  let userId = ch.userId;
  if (!userId) {
    if (findUserByEmail(ch.email)) return NextResponse.json({ error: "Email already registered." }, { status: 409 });
    userId = insertUser(ch.email, ch.webauthnId);
  }
  insertCredential({
    id: credential.id,
    user_id: userId,
    public_key: Buffer.from(credential.publicKey),
    counter: credential.counter,
    transports: credential.transports ? JSON.stringify(credential.transports) : null,
    device_type: credentialDeviceType,
    backed_up: credentialBackedUp ? 1 : 0,
    created_at: Date.now(),
  });
  return sessionResponse(userId);
}
