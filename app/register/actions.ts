"use server";

import { redirect } from "next/navigation";
import { pool } from "@/lib/db";
import { hashPassword } from "@/lib/password";

export type RegisterState = { error?: string };

export async function register(
  _prevState: RegisterState,
  formData: FormData,
): Promise<RegisterState> {
  const fullName = String(formData.get("fullName") ?? "").trim();
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (fullName.length < 2) {
    return { error: "Shkruani emrin e plotë." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Emaili nuk është i vlefshëm." };
  }
  if (password.length < 8 || password.length > 128) {
    return { error: "Fjalëkalimi duhet të ketë 8 deri në 128 shenja." };
  }

  const passwordHash = await hashPassword(password);

  try {
    await pool.query(
      "INSERT INTO users (full_name, email, password_hash) VALUES ($1, $2, $3)",
      [fullName, email, passwordHash],
    );
  } catch (err) {
    if ((err as { code?: string }).code === "23505") {
      return { error: "Ky email është i regjistruar tashmë." };
    }
    throw err;
  }

  redirect("/login");
}
