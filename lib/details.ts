import { pool } from "@/lib/db";
import { createNotification, statusMessage } from "@/lib/notifications";
import type { CurrentUser } from "@/lib/session";
import { notifyChat } from "@/lib/chat-events";

export type ReportDetails = {
  id: number;
  description: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  photoPath: string | null;
  categoryName: string;
  reporterId: number;
  reporterName: string;
  assignedToId: number | null;
  assignedName: string | null;
  lat: number;
  lng: number;
};

export async function getReportDetails(
  id: number,
): Promise<ReportDetails | null> {
  const result = await pool.query<{
    id: number;
    description: string;
    status: string;
    created_at: Date;
    updated_at: Date;
    photo_path: string | null;
    category_name: string;
    reporter_id: number;
    reporter_name: string;
    assigned_to_id: number | null;
    assigned_name: string | null;
    lat: number;
    lng: number;
  }>(
    `SELECT r.id, r.description, r.status, r.created_at, r.updated_at,
            r.photo_path, c.category_name,
            r.user_id AS reporter_id,
            u.full_name AS reporter_name,
            r.assigned_to AS assigned_to_id,
            s.full_name AS assigned_name,
            ST_Y(r.location::geometry) AS lat,
            ST_X(r.location::geometry) AS lng
     FROM reports r
     JOIN categories c ON c.id = r.category_id
     JOIN users u ON u.id = r.user_id
     LEFT JOIN users s ON s.id = r.assigned_to
     WHERE r.id = $1`,
    [id],
  );

  const row = result.rows[0];
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    description: row.description,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    photoPath: row.photo_path,
    categoryName: row.category_name,
    reporterId: row.reporter_id,
    reporterName: row.reporter_name,
    assignedToId: row.assigned_to_id,
    assignedName: row.assigned_name,
    lat: row.lat,
    lng: row.lng,
  };
}

export function canViewReport(
  user: CurrentUser,
  report: ReportDetails,
): boolean {
  if (user.role === "admin") {
    return true;
  }
  if (report.reporterId === user.id) {
    return true;
  }
  return user.role === "staff" && report.assignedToId === user.id;
}

export type HistoryEntry = {
  id: number;
  eventType: string;
  oldStatus: string | null;
  newStatus: string | null;
  note: string | null;
  createdAt: Date;
  actorName: string;
  assignedName: string | null;
};

export async function getReportHistory(
  reportId: number,
): Promise<HistoryEntry[]> {
  const result = await pool.query<{
    id: number;
    event_type: string;
    old_status: string | null;
    new_status: string | null;
    note: string | null;
    created_at: Date;
    actor_name: string;
    assigned_name: string | null;
  }>(
    `SELECT h.id, h.event_type, h.old_status, h.new_status, h.note,
            h.created_at,
            u.full_name AS actor_name,
            a.full_name AS assigned_name
     FROM report_history h
     JOIN users u ON u.id = h.changed_by
     LEFT JOIN users a ON a.id = h.assigned_to
     WHERE h.report_id = $1
     ORDER BY h.id`,
    [reportId],
  );

  return result.rows.map((row) => ({
    id: row.id,
    eventType: row.event_type,
    oldStatus: row.old_status,
    newStatus: row.new_status,
    note: row.note,
    createdAt: row.created_at,
    actorName: row.actor_name,
    assignedName: row.assigned_name,
  }));
}

const TRANSITIONS: Record<string, string[]> = {
  submitted: ["rejected"],
  assigned: ["accepted", "rejected"],
  accepted: ["in_progress", "rejected"],
  in_progress: ["resolved"],
};

export function allowedNextStatuses(
  user: CurrentUser,
  report: { status: string; assignedToId: number | null },
): string[] {
  const next = TRANSITIONS[report.status] ?? [];

  if (user.role === "admin") {
    return report.status === "submitted" ? next : [];
  }
  if (user.role === "staff" && report.assignedToId === user.id) {
    return next;
  }
  return [];
}

export type ChangeStatusResult =
  | { ok: true }
  | {
      error:
        | "not_found"
        | "forbidden"
        | "invalid_transition"
        | "note_required"
        | "note_too_long";
    };

export async function changeStatus(
  user: CurrentUser,
  reportId: number,
  newStatus: string,
  note: string,
): Promise<ChangeStatusResult> {
  const cleanNote = note.trim();
  if (cleanNote.length > 500) {
    return { error: "note_too_long" };
  }
  if (newStatus === "rejected" && cleanNote.length === 0) {
    return { error: "note_required" };
  }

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
      status: oldStatus,
      assigned_to: assignedTo,
      user_id: reporterId,
    } = report.rows[0];

    const isAdmin = user.role === "admin";
    const isAssignedStaff = user.role === "staff" && assignedTo === user.id;
    if (!isAdmin && !isAssignedStaff) {
      await client.query("ROLLBACK");
      return { error: "forbidden" };
    }

    const allowed = allowedNextStatuses(user, {
      status: oldStatus,
      assignedToId: assignedTo,
    });
    if (!allowed.includes(newStatus)) {
      await client.query("ROLLBACK");
      return { error: "invalid_transition" };
    }

    await client.query(
      "UPDATE reports SET status = $2, updated_at = now() WHERE id = $1",
      [reportId, newStatus],
    );
    await client.query(
      `INSERT INTO report_history
         (report_id, changed_by, event_type, old_status, new_status, note)
       VALUES ($1, $2, 'status_changed', $3, $4, $5)`,
      [reportId, user.id, oldStatus, newStatus, cleanNote || null],
    );

    if (reporterId !== user.id) {
      await createNotification(
        client,
        reporterId,
        reportId,
        statusMessage(reportId, newStatus, cleanNote),
      );
    }

    await notifyChat(client, reportId);
    await client.query("COMMIT");
    return { ok: true };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}
