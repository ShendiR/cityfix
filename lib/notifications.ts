import type { PoolClient } from "pg";
import { pool } from "@/lib/db";
import { statusLabels } from "@/lib/labels";

export async function createNotification(
  client: PoolClient,
  userId: number,
  reportId: number,
  message: string,
): Promise<void> {
  await client.query(
    `INSERT INTO notifications (user_id, report_id, message)
     VALUES ($1, $2, $3)`,
    [userId, reportId, message],
  );
}

// Si createNotification, por nuk e krijon nëse përdoruesi ka tashmë një
// njoftim të palexuar të njëjtë për këtë raport (kundër mbushjes me njoftime
// kur shkëmbehen shumë mesazhe).
export async function notifyOnce(
  client: PoolClient,
  userId: number,
  reportId: number,
  message: string,
): Promise<void> {
  await client.query(
    `INSERT INTO notifications (user_id, report_id, message)
     SELECT $1::int, $2::int, $3::text
     WHERE NOT EXISTS (
       SELECT 1 FROM notifications
       WHERE user_id = $1 AND report_id = $2
         AND message = $3 AND is_read = false
     )`,
    [userId, reportId, message],
  );
}

export function statusMessage(
  reportId: number,
  newStatus: string,
  note: string,
): string {
  const label = statusLabels[newStatus] ?? newStatus;
  const base = `Raporti nr. ${reportId} ndryshoi statusin: ${label}.`;
  return note ? `${base} Arsyeja: ${note}` : base;
}

export async function countUnread(userId: number): Promise<number> {
  const result = await pool.query<{ total: number }>(
    `SELECT count(*)::int AS total
     FROM notifications
     WHERE user_id = $1 AND is_read = false`,
    [userId],
  );
  return result.rows[0].total;
}

export type NotificationItem = {
  id: number;
  reportId: number;
  message: string;
  isRead: boolean;
  createdAt: Date;
};

export async function getNotifications(
  userId: number,
): Promise<NotificationItem[]> {
  const result = await pool.query<{
    id: number;
    report_id: number;
    message: string;
    is_read: boolean;
    created_at: Date;
  }>(
    `SELECT id, report_id, message, is_read, created_at
     FROM notifications
     WHERE user_id = $1
     ORDER BY created_at DESC, id DESC
     LIMIT 50`,
    [userId],
  );

  return result.rows.map((row) => ({
    id: row.id,
    reportId: row.report_id,
    message: row.message,
    isRead: row.is_read,
    createdAt: row.created_at,
  }));
}

export async function markAllRead(userId: number): Promise<void> {
  await pool.query(
    "UPDATE notifications SET is_read = true WHERE user_id = $1 AND is_read = false",
    [userId],
  );
}
