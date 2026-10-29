import { pool } from "@/lib/db";

export type NewReport = {
  userId: number;
  categoryId: number;
  description: string;
  lat: number;
  lng: number;
};

export async function createReport(input: NewReport): Promise<number> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const result = await client.query<{ id: number }>(
      `INSERT INTO reports (user_id, category_id, description, location)
       VALUES ($1, $2, $3, ST_SetSRID(ST_MakePoint($4, $5), 4326)::geography)
       RETURNING id`,
      [input.userId, input.categoryId, input.description, input.lng, input.lat],
    );
    const reportId = result.rows[0].id;

    await client.query(
      `INSERT INTO report_history (report_id, changed_by, event_type, new_status)
       VALUES ($1, $2, 'created', 'submitted')`,
      [reportId, input.userId],
    );

    await client.query("COMMIT");
    return reportId;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}
