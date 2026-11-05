import { pool } from "@/lib/db";
import type { Role } from "@/lib/session";

export const ROLES: Role[] = ["citizen", "staff", "admin"];

export function isRole(value: string): value is Role {
  return (ROLES as string[]).includes(value);
}

export type UserRow = {
  id: number;
  fullName: string;
  email: string;
  role: Role;
  createdAt: Date;
};

export async function getAllUsers(): Promise<UserRow[]> {
  const result = await pool.query<{
    id: number;
    full_name: string;
    email: string;
    role: Role;
    created_at: Date;
  }>(
    `SELECT id, full_name, email, role, created_at
     FROM users
     ORDER BY created_at, id`,
  );

  return result.rows.map((row) => ({
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    role: row.role,
    createdAt: row.created_at,
  }));
}

export type ChangeRoleResult =
  | { ok: true }
  | { error: "self" | "last_admin" | "not_found" };

export async function changeUserRole(
  actingAdminId: number,
  targetUserId: number,
  newRole: Role,
): Promise<ChangeRoleResult> {
  if (actingAdminId === targetUserId) {
    return { error: "self" };
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const admins = await client.query(
      "SELECT id FROM users WHERE role = 'admin' FOR UPDATE",
    );
    const target = await client.query<{ role: Role }>(
      "SELECT role FROM users WHERE id = $1 FOR UPDATE",
      [targetUserId],
    );

    if (target.rowCount === 0) {
      await client.query("ROLLBACK");
      return { error: "not_found" };
    }

    const targetIsAdmin = target.rows[0].role === "admin";
    if (targetIsAdmin && newRole !== "admin" && (admins.rowCount ?? 0) <= 1) {
      await client.query("ROLLBACK");
      return { error: "last_admin" };
    }

    await client.query("UPDATE users SET role = $1 WHERE id = $2", [
      newRole,
      targetUserId,
    ]);

    await client.query("COMMIT");
    return { ok: true };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}
