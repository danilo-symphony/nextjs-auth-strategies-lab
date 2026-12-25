"use server";

import { redirect } from "next/navigation";
import * as store from "./store";
import { createSession, destroySession, getSession } from "./auth";
import { hashPassword, validatePassword, verifyPassword } from "@/lib/password";
import { isValidEmail, normalizeEmail } from "@/lib/validation";

export type FormState = { error?: string } | undefined;

function read(formData: FormData) {
  return {
    email: normalizeEmail(formData.get("email")),
    password: String(formData.get("password") ?? ""),
  };
}

export async function register(_: FormState, formData: FormData): Promise<FormState> {
  const { email, password } = read(formData);
  if (!isValidEmail(email)) return { error: "Enter a valid email." };
  const pwError = validatePassword(password);
  if (pwError) return { error: pwError };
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
