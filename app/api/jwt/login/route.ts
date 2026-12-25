import { NextResponse } from "next/server";
import { verifyPassword } from "@/lib/password";
import { normalizeEmail } from "@/lib/validation";
import { findUserByEmail } from "@/lib/jwt/store";
import { tokenResponse } from "@/lib/jwt/tokens";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const email = normalizeEmail(body.email);
  const user = findUserByEmail(email);
  if (!(await verifyPassword(user?.password_hash, String(body.password ?? ""))) || !user) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }
  return tokenResponse(user);
}
