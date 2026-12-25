import { NextResponse } from "next/server";
import { verifyAuthenticationResponse } from "@simplewebauthn/server";
import { readChallenge, getRelyingParty, sessionResponse } from "@/lib/passkey/auth";
import { findCredential, touchCredential } from "@/lib/passkey/store";

export async function POST(req: Request) {
  const ch = await readChallenge("login");
  if (!ch) return NextResponse.json({ error: "Challenge expired. Try again." }, { status: 400 });
  const body = await req.json();
  const cred = findCredential(String(body?.id));
  if (!cred) return NextResponse.json({ error: "Unknown passkey." }, { status: 401 });
  const { relyingPartyId, origin } = getRelyingParty(req);

  let v;
  try {
    v = await verifyAuthenticationResponse({
      response: body,
      expectedChallenge: ch.challenge,
      expectedOrigin: origin,
      expectedRPID: relyingPartyId,
      requireUserVerification: true,
      credential: {
        id: cred.id,
        publicKey: new Uint8Array(cred.public_key),
        counter: cred.counter,
        transports: cred.transports ? JSON.parse(cred.transports) : undefined,
      },
    });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 401 });
  }
  if (!v.verified) return NextResponse.json({ error: "Verification failed." }, { status: 401 });

  touchCredential(cred.id, v.authenticationInfo.newCounter);
  return sessionResponse(cred.user_id);
}
