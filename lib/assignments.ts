import { pool } from "@/lib/db";
import { createNotification, statusMessage } from "@/lib/notifications";

export type StaffMember = { id: number; fullName: string };

export async function getStaffMembers(): Promise<StaffMember[]> {
  const result = await pool.query<{ id: number; full_name: string }>(
    "SELECT id, full_name FROM users WHERE role = 'staff' ORDER BY full_name",
  );
  return result.rows.map((row) => ({ id: row.id, fullName: row.full_name }));
}

export type AssignResult =
  | { ok: true }
  | { error: "not_found" | "closed" | "not_staff" | "same" };

export async function assignReport(
  adminId: number,
  reportId: number,
  staffId: number,
): Promise<AssignResult> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const report = await client.query<{
      status: string;
      assigned_to: number | null;
      user_id: number;
    }>(
      "SELECT status, assigned_to, user_id FROM reports WHERE id = $1 FOR UPDATE",
      [reportId],
    );
    if (report.rowCount === 0) {
      await client.query("ROLLBACK");
      return { error: "not_found" };
    }

    const {
      status,
      assigned_to: currentStaffId,
      user_id: reporterId,
    } = report.rows[0];
    if (status === "resolved" || status === "rejected") {
      await client.query("ROLLBACK");
      return { error: "closed" };
    }

    const staff = await client.query(
      "SELECT 1 FROM users WHERE id = $1 AND role = 'staff'",
      [staffId],
    );
    if (staff.rowCount === 0) {
      await client.query("ROLLBACK");
      return { error: "not_staff" };
    }

    if (currentStaffId === staffId) {
      await client.query("ROLLBACK");
      return { error: "same" };
    }

    if (status === "submitted") {
      await client.query(
        `UPDATE reports
         SET status = 'accepted', assigned_to = $2, updated_at = now()
         WHERE id = $1`,
        [reportId, staffId],
      );
      await client.query(
        `INSERT INTO report_history
           (report_id, changed_by, event_type, old_status, new_status)
         VALUES ($1, $2, 'status_changed', 'submitted', 'accepted')`,
        [reportId, adminId],
      );
      if (reporterId !== adminId) {
        await createNotification(
          client,
          reporterId,
          reportId,
          statusMessage(reportId, "accepted", ""),
        );
      }
    } else {
      await client.query(
        "UPDATE reports SET assigned_to = $2, updated_at = now() WHERE id = $1",
        [reportId, staffId],
      );
    }

    await client.query(
      `INSERT INTO report_history
         (report_id, changed_by, event_type, assigned_to)
       VALUES ($1, $2, 'assigned', $3)`,
      [reportId, adminId, staffId],
    );
    await createNotification(
      client,
      staffId,
      reportId,
      `Ju është caktuar raporti nr. ${reportId}.`,
    );

    await client.query("COMMIT");
    return { ok: true };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export type AssignedReport = {
  id: number;
  description: string;
  status: string;
  updatedAt: Date;
  photoPath: string | null;
  categoryName: string;
  reporterName: string;
  lat: number;
  lng: number;
};

export async function getAssignedReports(
  staffId: number,
): Promise<AssignedReport[]> {
  const result = await pool.query<{
    id: number;
    description: string;
    status: string;
    updated_at: Date;
    photo_path: string | null;
    category_name: string;
    reporter_name: string;
    lat: number;
    lng: number;
  }>(
    `SELECT r.id, r.description, r.status, r.updated_at, r.photo_path,
            c.category_name,
            u.full_name AS reporter_name,
            ST_Y(r.location::geometry) AS lat,
            ST_X(r.location::geometry) AS lng
     FROM reports r
     JOIN categories c ON c.id = r.category_id
     JOIN users u ON u.id = r.user_id
     WHERE r.assigned_to = $1
     ORDER BY
       CASE WHEN r.status IN ('resolved', 'rejected') THEN 1 ELSE 0 END,
       r.updated_at DESC`,
    [staffId],
  );

  return result.rows.map((row) => ({
    id: row.id,
    description: row.description,
    status: row.status,
    updatedAt: row.updated_at,
    photoPath: row.photo_path,
    categoryName: row.category_name,
    reporterName: row.reporter_name,
    lat: row.lat,
    lng: row.lng,
  }));
}
