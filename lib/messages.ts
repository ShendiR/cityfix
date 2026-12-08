import { pool } from "@/lib/db";
import { notifyOnce } from "@/lib/notifications";
import type { CurrentUser } from "@/lib/session";
import { notifyChat } from "@/lib/chat-events";

export const MAX_MESSAGE_LENGTH = 500;

type ChatReport = {
  status: string;
  assignedToId: number | null;
  reporterId: number;
};

export function isParticipant(user: CurrentUser, report: ChatReport): boolean {
  if (user.role === "admin") {
    return true;
  }
  if (report.reporterId === user.id) {
    return true;
  }
  return user.role === "staff" && report.assignedToId === user.id;
}

export function isChatOpen(report: ChatReport): boolean {
  return (
    report.assignedToId !== null &&
    report.status !== "resolved" &&
    report.status !== "rejected"
  );
}

export function canSend(user: CurrentUser, report: ChatReport): boolean {
  return isParticipant(user, report) && isChatOpen(report);
}

export type ChatMessage = {
  id: number;
  senderId: number;
  senderName: string;
  senderRole: string;
  body: string;
  sentAt: string;
};

function formatSentAt(date: Date): string {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${day}.${month} ${hours}:${minutes}`;
}

export async function getMessages(reportId: number): Promise<ChatMessage[]> {
  const result = await pool.query<{
    id: number;
    sender_id: number;
    sender_name: string;
    sender_role: string;
    body: string;
    created_at: Date;
  }>(
    `SELECT * FROM (
       SELECT m.id, m.sender_id,
              u.full_name AS sender_name,
              u.role AS sender_role,
              m.body, m.created_at
       FROM messages m
       JOIN users u ON u.id = m.sender_id
       WHERE m.report_id = $1
       ORDER BY m.id DESC
       LIMIT 200
     ) latest
     ORDER BY id`,
    [reportId],
  );

  return result.rows.map((row) => ({
    id: row.id,
    senderId: row.sender_id,
    senderName: row.sender_name,
    senderRole: row.sender_role,
    body: row.body,
    sentAt: formatSentAt(row.created_at),
  }));
}

export type SendMessageResult =
  | { ok: true }
  | {
      error: "empty" | "too_long" | "not_found" | "forbidden" | "closed";
    };

export async function sendMessage(
  user: CurrentUser,
  reportId: number,
  text: string,
): Promise<SendMessageResult> {
  const body = text.trim();
  if (body.length === 0) {
    return { error: "empty" };
  }
  if (body.length > MAX_MESSAGE_LENGTH) {
    return { error: "too_long" };
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const found = await client.query<{
      status: string;
      assigned_to: number | null;
      user_id: number;
    }>(
      "SELECT status, assigned_to, user_id FROM reports WHERE id = $1 FOR UPDATE",
      [reportId],
    );
    if (found.rowCount === 0) {
      await client.query("ROLLBACK");
      return { error: "not_found" };
    }

    const row = found.rows[0];
    const report: ChatReport = {
      status: row.status,
      assignedToId: row.assigned_to,
      reporterId: row.user_id,
    };

    if (!isParticipant(user, report)) {
      await client.query("ROLLBACK");
      return { error: "forbidden" };
    }
    if (!isChatOpen(report)) {
      await client.query("ROLLBACK");
      return { error: "closed" };
    }

    await client.query(
      "INSERT INTO messages (report_id, sender_id, body) VALUES ($1, $2, $3)",
      [reportId, user.id, body],
    );

    const recipients = [report.reporterId, report.assignedToId].filter(
      (id): id is number => id !== null && id !== user.id,
    );
    for (const recipientId of recipients) {
      await notifyOnce(
        client,
        recipientId,
        reportId,
        `Mesazh i ri te raporti nr. ${reportId}.`,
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
