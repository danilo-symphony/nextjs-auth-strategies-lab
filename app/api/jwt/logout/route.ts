import { NextResponse } from "next/server";
import { REFRESH_COOKIE } from "@/lib/jwt/tokens";

// Stateless logout only forgets the refresh cookie. Already-issued access tokens stay valid until they expire.
export function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(REFRESH_COOKIE, "", { path: "/api/jwt", maxAge: 0 });
  return res;
}
