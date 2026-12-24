import { NextResponse } from "next/server";
import { hashPassword } from "@/lib/session/auth";
import { findUserByEmail, insertUser } from "@/lib/jwt/store";
import { tokenResponse } from "@/lib/jwt/tokens";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  if (!EMAIL_RE.test(email)) return NextResponse.json({ error: "Enter a valid email." }, { status: 400 });
  if (password.length < 8) return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  if (findUserByEmail(email)) return NextResponse.json({ error: "That email is already registered." }, { status: 409 });

  const id = insertUser(email, await hashPassword(password));
  return tokenResponse({ id, email });
}
