import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { REFRESH_COOKIE, tokenResponse, verifyToken } from "@/lib/jwt/tokens";

// Trades a valid refresh cookie for a new access token (and a rotated refresh cookie).
export async function POST() {
  const token = (await cookies()).get(REFRESH_COOKIE)?.value;
  const claims = token && (await verifyToken(token, "refresh"));
  if (!claims) return NextResponse.json({ error: "No valid refresh token." }, { status: 401 });
  return tokenResponse(claims);
}
