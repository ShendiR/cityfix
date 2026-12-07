import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import {
  allowedNextStatuses,
  canViewReport,
  getReportDetails,
  getReportHistory,
  type HistoryEntry,
} from "@/lib/details";
import { statusLabels } from "@/lib/labels";
import { canSend, getMessages } from "@/lib/messages";
import { changeStatusAction } from "./actions";
import Chat from "./Chat";

const messages: Record<string, { text: string; ok: boolean }> = {
  ok: { text: "Statusi u ndryshua me sukses.", ok: true },
  not_found: { text: "Raporti nuk ekziston.", ok: false },
  forbidden: {
    text: "Nuk keni të drejtë ta ndryshoni këtë raport.",
    ok: false,
  },
  invalid_transition: {
    text: "Ky ndryshim statusi nuk lejohet.",
    ok: false,
  },
  note_required: {
    text: "Shënimi është i detyrueshëm kur refuzohet një raport.",
    ok: false,
  },
  note_too_long: {
    text: "Shënimi është shumë i gjatë (maksimumi 500 shenja).",
    ok: false,
  },
};

function formatDateTime(date: Date): string {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${day}.${month}.${date.getFullYear()} ${hours}:${minutes}`;
}

function describe(entry: HistoryEntry): string {
  if (entry.eventType === "created") {
    return `${entry.actorName} e krijoi raportin.`;
  }
  if (entry.eventType === "assigned") {
    return `${entry.actorName} e caktoi te ${entry.assignedName ?? "një staf"}.`;
  }
  const from = statusLabels[entry.oldStatus ?? ""] ?? "-";
  const to = statusLabels[entry.newStatus ?? ""] ?? "-";
  return `${entry.actorName} e ndryshoi statusin nga "${from}" në "${to}".`;
}

export default async function ReportDetailsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ msg?: string }>;
}) {
  const user = await requireUser();

  const { id } = await params;
  const reportId = Number(id);
  if (!Number.isInteger(reportId) || reportId < 1) {
    notFound();
  }

  const report = await getReportDetails(reportId);
  if (!report || !canViewReport(user, report)) {
    notFound();
  }

  const { msg } = await searchParams;
  const message =
    msg && Object.hasOwn(messages, msg) ? messages[msg] : undefined;
  const backHref =
    user.role === "admin"
      ? "/admin/reports"
      : user.role === "staff"
        ? "/staff"
        : "/reports";

  const history = await getReportHistory(reportId);
  const nextStatuses = allowedNextStatuses(user, report);
  const chatMessages = await getMessages(reportId);
  const chatCanSend = canSend(user, report);
  const isCitizenOwner =
    user.id === report.reporterId && user.role === "citizen";

  return (
    <main className="wide">
      <h1>
        Raporti nr. {report.id}{" "}
        <span className={`badge badge-${report.status}`}>
          {statusLabels[report.status] ?? report.status}
        </span>
      </h1>

      {message &&
        (message.ok ? (
          <p role="status" className="notice">
            {message.text}
          </p>
        ) : (
          <p role="alert">{message.text}</p>
        ))}

      <dl className="details">
        <dt>Kategoria</dt>
        <dd>{report.categoryName}</dd>
        <dt>Përshkrimi</dt>
        <dd>{report.description}</dd>
        {!isCitizenOwner && (
          <>
            <dt>Raportuesi</dt>
            <dd>{report.reporterName}</dd>
          </>
        )}
        <dt>Caktuar te</dt>
        <dd>{report.assignedName ?? "-"}</dd>
        <dt>Krijuar</dt>
        <dd>{formatDateTime(report.createdAt)}</dd>
        <dt>Përditësuar</dt>
        <dd>{formatDateTime(report.updatedAt)}</dd>
        <dt>Vendndodhja</dt>
        <dd>
          <a
            href={`https://www.openstreetmap.org/?mlat=${report.lat}&mlon=${report.lng}#map=18/${report.lat}/${report.lng}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Shiko në hartë
          </a>
        </dd>
      </dl>

      {report.photoPath && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={`/uploads/${report.photoPath}`}
          alt="Foto e problemit"
          width={320}
        />
      )}

      <h2>Historiku i trajtimit</h2>
      <ol className="timeline">
        {history.map((entry) => (
          <li key={entry.id}>
            <time>{formatDateTime(entry.createdAt)}</time>
            {describe(entry)}
            {entry.note && <p className="note">Arsyeja: {entry.note}</p>}
          </li>
        ))}
      </ol>

      <h2>Biseda</h2>
      <Chat
        reportId={report.id}
        currentUserId={user.id}
        initialMessages={chatMessages}
        initialCanSend={chatCanSend}
      />

      {nextStatuses.length > 0 && (
        <>
          <h2>Ndrysho statusin</h2>
          <form action={changeStatusAction}>
            <input type="hidden" name="reportId" value={report.id} />

            <label htmlFor="status">Statusi i ri</label>
            <select id="status" name="status" required defaultValue="">
              <option value="" disabled>
                Zgjidhni statusin
              </option>
              {nextStatuses.map((s) => (
                <option key={s} value={s}>
                  {statusLabels[s]}
                </option>
              ))}
            </select>

            <label htmlFor="note">Shënim (i detyrueshëm kur refuzohet)</label>
            <textarea id="note" name="note" rows={3} maxLength={500} />

            <button type="submit">Ruaj statusin</button>
          </form>
        </>
      )}

      <p>
        <Link href={backHref} className="back">
          ← Kthehu te lista
        </Link>
      </p>
    </main>
  );
}
