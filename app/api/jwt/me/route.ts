import { NextResponse } from "next/server";
import { bearer, verifyToken } from "@/lib/jwt/tokens";

// Protected API: needs "Authorization: Bearer <access token>". Verified by signature only, no DB or session lookup.
export async function GET(req: Request) {
  const token = bearer(req);
  const claims = token && (await verifyToken(token, "access"));
  if (!claims) return NextResponse.json({ error: "Invalid or expired token." }, { status: 401 });
  return NextResponse.json({
    message: `Hello ${claims.email}, this response is protected by a JWT.`,
    userId: claims.id,
    email: claims.email,
    tokenExpiresAt: new Date(claims.exp * 1000).toISOString(),
  });
}
