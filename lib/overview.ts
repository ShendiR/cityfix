import { pool } from "@/lib/db";

export type PublicOverview = {
  total: number;
  inProgress: number;
  resolved: number;
};

export async function getPublicOverview(): Promise<PublicOverview> {
  const result = await pool.query<{
    total: number;
    in_progress: number;
    resolved: number;
  }>(
    `SELECT count(*) FILTER (WHERE status <> 'rejected')::int AS total,
            count(*) FILTER (WHERE status IN ('accepted', 'in_progress'))::int AS in_progress,
            count(*) FILTER (WHERE status = 'resolved')::int AS resolved
     FROM reports`,
  );
  const row = result.rows[0];
  return {
    total: row.total,
    inProgress: row.in_progress,
    resolved: row.resolved,
  };
}
