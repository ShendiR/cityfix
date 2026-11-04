import { pool } from "@/lib/db";

export type AdminReport = {
  id: number;
  description: string;
  status: string;
  createdAt: Date;
  photoPath: string | null;
  categoryName: string;
  reporterName: string;
  reporterEmail: string;
  assignedName: string | null;
};

export type AdminFilters = {
  categoryId: number | null;
  status: string | null;
};

export async function getAdminReports(
  filters: AdminFilters,
): Promise<AdminReport[]> {
  const result = await pool.query<{
    id: number;
    description: string;
    status: string;
    created_at: Date;
    photo_path: string | null;
    category_name: string;
    reporter_name: string;
    reporter_email: string;
    assigned_name: string | null;
  }>(
    `SELECT r.id, r.description, r.status, r.created_at, r.photo_path,
            c.category_name,
            u.full_name AS reporter_name,
            u.email AS reporter_email,
            s.full_name AS assigned_name
     FROM reports r
     JOIN categories c ON c.id = r.category_id
     JOIN users u ON u.id = r.user_id
     LEFT JOIN users s ON s.id = r.assigned_to
     WHERE ($1::int IS NULL OR r.category_id = $1)
       AND ($2::text IS NULL OR r.status = $2)
     ORDER BY r.created_at DESC
     LIMIT 200`,
    [filters.categoryId, filters.status],
  );

  return result.rows.map((row) => ({
    id: row.id,
    description: row.description,
    status: row.status,
    createdAt: row.created_at,
    photoPath: row.photo_path,
    categoryName: row.category_name,
    reporterName: row.reporter_name,
    reporterEmail: row.reporter_email,
    assignedName: row.assigned_name,
  }));
}

export type AdminCounts = {
  reports: number;
  pending: number;
  users: number;
};

export async function getAdminCounts(): Promise<AdminCounts> {
  const result = await pool.query<AdminCounts>(
    `SELECT
       (SELECT count(*) FROM reports)::int AS reports,
       (SELECT count(*) FROM reports WHERE status = 'submitted')::int AS pending,
       (SELECT count(*) FROM users)::int AS users`,
  );
  return result.rows[0];
}
