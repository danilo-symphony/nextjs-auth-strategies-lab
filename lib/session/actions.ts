"use server";

import { redirect } from "next/navigation";
import * as store from "./store";
import { createSession, destroySession, getSession, hashPassword, verifyPassword } from "./auth";

export type FormState = { error?: string } | undefined;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function read(formData: FormData) {
  return {
    email: String(formData.get("email") ?? "").trim().toLowerCase(),
    password: String(formData.get("password") ?? ""),
  };
}

export async function register(_: FormState, formData: FormData): Promise<FormState> {
  const { email, password } = read(formData);
  if (!EMAIL_RE.test(email)) return { error: "Enter a valid email." };
  if (password.length < 8) return { error: "Password must be at least 8 characters." };
  if (store.findUserByEmail(email)) return { error: "That email is already registered." };

  const userId = store.insertUser(email, await hashPassword(password));
  await createSession(userId);
  redirect("/session/dashboard");
}

export async function login(_: FormState, formData: FormData): Promise<FormState> {
  const { email, password } = read(formData);
  const user = store.findUserByEmail(email);
  if (!(await verifyPassword(user?.password_hash, password)) || !user) {
    return { error: "Invalid email or password." }; // same message for both cases
  }
  await createSession(user.id);
  redirect("/session/dashboard");
}

export async function logout() {
  await destroySession();
  redirect("/session");
}

export async function revokeOtherSessions() {
  const s = await getSession();
  if (!s) redirect("/session");
  store.deleteOtherSessions(s.row.user_id, s.row.id_hash);
  redirect("/session/dashboard");
}
