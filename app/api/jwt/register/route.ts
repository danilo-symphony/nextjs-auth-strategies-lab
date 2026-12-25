import { NextResponse } from "next/server";
import { hashPassword, validatePassword } from "@/lib/password";
import { findUserByEmail, insertUser } from "@/lib/jwt/store";
import { tokenResponse } from "@/lib/jwt/tokens";
import { isValidEmail, normalizeEmail } from "@/lib/validation";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const email = normalizeEmail(body.email);
  const password = String(body.password ?? "");
  if (!isValidEmail(email)) return NextResponse.json({ error: "Enter a valid email." }, { status: 400 });
  const pwError = validatePassword(password);
  if (pwError) return NextResponse.json({ error: pwError }, { status: 400 });
  if (findUserByEmail(email)) return NextResponse.json({ error: "That email is already registered." }, { status: 409 });

  const id = insertUser(email, await hashPassword(password));
  return tokenResponse({ id, email });
}
