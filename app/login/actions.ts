"use server";

import { redirect } from "next/navigation";
import { pool } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";
import { createSession } from "@/lib/session";

export type LoginState = { error?: string };

export async function login(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");

  const result = await pool.query<{ id: number; password_hash: string }>(
    "SELECT id, password_hash FROM users WHERE lower(email) = $1",
    [email],
  );
  const user = result.rows[0];

  if (!user) {
    await hashPassword(password);
    return { error: "Emaili ose fjalëkalimi është i gabuar." };
  }

  const ok = await verifyPassword(password, user.password_hash);
  if (!ok) {
    return { error: "Emaili ose fjalëkalimi është i gabuar." };
  }

  await createSession(user.id);
  redirect("/");
}
