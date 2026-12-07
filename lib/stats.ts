import { pool } from "@/lib/db";

export type StatusCount = { status: string; total: number };
export type CategoryCount = { name: string; total: number };
export type MonthCount = { month: string; total: number };
export type StaffLoad = { name: string; open: number; resolved: number };

export type Stats = {
  total: number;
  open: number;
  resolved: number;
  rejected: number;
  avgResolveHours: number | null;
  byStatus: StatusCount[];
  byCategory: CategoryCount[];
  byMonth: MonthCount[];
  staffLoad: StaffLoad[];
};

const STATUS_ORDER = [
  "submitted",
  "assigned",
  "accepted",
  "in_progress",
  "resolved",
  "rejected",
];

async function countByStatus(): Promise<StatusCount[]> {
  const result = await pool.query<{ status: string; total: number }>(
    "SELECT status, count(*)::int AS total FROM reports GROUP BY status",
  );

  return STATUS_ORDER.map((status) => ({
    status,
    total: result.rows.find((row) => row.status === status)?.total ?? 0,
  }));
}

async function countByCategory(): Promise<CategoryCount[]> {
  const result = await pool.query<{ name: string; total: number }>(
    `SELECT c.category_name AS name, count(r.id)::int AS total
     FROM categories c
     LEFT JOIN reports r ON r.category_id = c.id
     GROUP BY c.id, c.category_name
     ORDER BY total DESC, c.category_name`,
  );
  return result.rows;
}

async function countByMonth(): Promise<MonthCount[]> {
  const result = await pool.query<{ month: string; total: number }>(
    `SELECT to_char(m, 'YYYY-MM') AS month, count(r.id)::int AS total
     FROM generate_series(
            date_trunc('month', now()) - interval '5 months',
            date_trunc('month', now()),
            interval '1 month'
          ) AS m
     LEFT JOIN reports r ON date_trunc('month', r.created_at) = m
     GROUP BY m
     ORDER BY m`,
  );
  return result.rows;
}

async function loadPerStaff(): Promise<StaffLoad[]> {
  const result = await pool.query<{
    name: string;
    open: number;
    resolved: number;
  }>(
    `SELECT u.full_name AS name,
            count(*) FILTER (WHERE r.status IN ('assigned', 'accepted', 'in_progress'))::int AS open,
            count(*) FILTER (WHERE r.status = 'resolved')::int AS resolved
     FROM users u
     LEFT JOIN reports r ON r.assigned_to = u.id
     WHERE u.role = 'staff'
     GROUP BY u.id, u.full_name
     ORDER BY u.full_name`,
  );
  return result.rows;
}

async function averageResolveHours(): Promise<number | null> {
  const result = await pool.query<{ hours: number | null }>(
    `SELECT avg(extract(epoch FROM (h.created_at - r.created_at)) / 3600)::float8 AS hours
     FROM reports r
     JOIN report_history h
       ON h.report_id = r.id
      AND h.event_type = 'status_changed'
      AND h.new_status = 'resolved'`,
  );
  return result.rows[0].hours;
}

export async function getStats(): Promise<Stats> {
  const [byStatus, byCategory, byMonth, staffLoad, avgResolveHours] =
    await Promise.all([
      countByStatus(),
      countByCategory(),
      countByMonth(),
      loadPerStaff(),
      averageResolveHours(),
    ]);

  const count = (status: string) =>
    byStatus.find((row) => row.status === status)?.total ?? 0;

  return {
    total: byStatus.reduce((sum, row) => sum + row.total, 0),
    open:
      count("submitted") +
      count("assigned") +
      count("accepted") +
      count("in_progress"),
    resolved: count("resolved"),
    rejected: count("rejected"),
    avgResolveHours,
    byStatus,
    byCategory,
    byMonth,
    staffLoad,
  };
}
