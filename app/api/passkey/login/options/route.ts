import { generateAuthenticationOptions } from "@simplewebauthn/server";
import { challengeResponse, getRelyingParty } from "@/lib/passkey/auth";

// No email asked: the browser shows the passkeys it has for this site ("discoverable credentials").
export async function POST(req: Request) {
  const options = await generateAuthenticationOptions({ rpID: getRelyingParty(req).relyingPartyId, userVerification: "required" });
  return challengeResponse(options, { challenge: options.challenge, kind: "login" });
}
