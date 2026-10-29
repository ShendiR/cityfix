import { pool } from "@/lib/db";

export type Category = { id: number; name: string };

export async function getCategories(): Promise<Category[]> {
  const result = await pool.query<{ id: number; category_name: string }>(
    "SELECT id, category_name FROM categories ORDER BY id",
  );
  return result.rows.map((row) => ({ id: row.id, name: row.category_name }));
}
