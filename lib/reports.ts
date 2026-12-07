import { pool } from "@/lib/db";

export type NewReport = {
  userId: number;
  categoryId: number;
  description: string;
  lat: number;
  lng: number;
  photoPath: string | null;
};

export async function createReport(input: NewReport): Promise<number> {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const result = await client.query<{ id: number }>(
      `INSERT INTO reports (user_id, category_id, description, location, photo_path)
       VALUES ($1, $2, $3, ST_SetSRID(ST_MakePoint($4, $5), 4326)::geography, $6)
       RETURNING id`,
      [
        input.userId,
        input.categoryId,
        input.description,
        input.lng,
        input.lat,
        input.photoPath,
      ],
    );
    const reportId = result.rows[0].id;

    await client.query(
      `INSERT INTO report_history (report_id, changed_by, event_type, new_status)
       VALUES ($1, $2, 'created', 'submitted')`,
      [reportId, input.userId],
    );

    await client.query(
      `INSERT INTO notifications (user_id, report_id, message)
       SELECT id, $1::int, $2::text FROM users WHERE role = 'admin'`,
      [reportId, `Raport i ri nr. ${reportId} pret caktim.`],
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

export type MyReport = {
  id: number;
  description: string;
  status: string;
  createdAt: Date;
  categoryName: string;
  photoPath: string | null;
};

export async function getReportsByUser(userId: number): Promise<MyReport[]> {
  const result = await pool.query<{
    id: number;
    description: string;
    status: string;
    created_at: Date;
    category_name: string;
    photo_path: string | null;
  }>(
    `SELECT r.id, r.description, r.status, r.created_at, r.photo_path, c.category_name
     FROM reports r
     JOIN categories c ON c.id = r.category_id
     WHERE r.user_id = $1
     ORDER BY r.created_at DESC`,
    [userId],
  );

  return result.rows.map((row) => ({
    id: row.id,
    description: row.description,
    status: row.status,
    createdAt: row.created_at,
    categoryName: row.category_name,
    photoPath: row.photo_path,
  }));
}

export type PublicReport = {
  id: number;
  description: string;
  status: string;
  createdAt: string;
  categoryName: string;
  photoPath: string | null;
  lat: number;
  lng: number;
};

export type PublicFilters = {
  categoryId: number | null;
  status: string | null;
};

export async function getPublicReports(
  filters: PublicFilters,
): Promise<PublicReport[]> {
  const result = await pool.query<{
    id: number;
    description: string;
    status: string;
    created_at: Date;
    photo_path: string | null;
    category_name: string;
    lat: number;
    lng: number;
  }>(
    `SELECT r.id, r.description, r.status, r.created_at, r.photo_path,
            c.category_name,
            ST_Y(r.location::geometry) AS lat,
            ST_X(r.location::geometry) AS lng
     FROM reports r
     JOIN categories c ON c.id = r.category_id
     WHERE r.status <> 'rejected'
       AND ($1::int IS NULL OR r.category_id = $1)
       AND ($2::text IS NULL OR r.status = $2)
     ORDER BY r.created_at DESC
     LIMIT 500`,
    [filters.categoryId, filters.status],
  );

  return result.rows.map((row) => ({
    id: row.id,
    description: row.description,
    status: row.status,
    createdAt: row.created_at.toISOString(),
    categoryName: row.category_name,
    photoPath: row.photo_path,
    lat: row.lat,
    lng: row.lng,
  }));
}
