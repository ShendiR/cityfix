import { pool } from "@/lib/db";

export default async function Home() {
  const result = await pool.query<{ id: number; category_name: string }>(
    "SELECT id, category_name FROM categories ORDER BY id",
  );

  return (
    <main>
      <h1>CityFix</h1>
      <ul>
        {result.rows.map((c) => (
          <li key={c.id}>{c.category_name}</li>
        ))}
      </ul>
    </main>
  );
}
