import Link from "next/link";
import { getAdminReports } from "@/lib/admin";
import { getStaffMembers } from "@/lib/assignments";
import { requireRole } from "@/lib/auth";
import { getCategories } from "@/lib/categories";
import { statusLabels } from "@/lib/labels";
import { assignReportAction } from "./actions";

const ALL_STATUSES = [
  "submitted",
  "assigned",
  "accepted",
  "in_progress",
  "resolved",
  "rejected",
];
const ASSIGNABLE_STATUSES = [
  "submitted",
  "assigned",
  "accepted",
  "in_progress",
];

const messages: Record<string, { text: string; ok: boolean }> = {
  ok: { text: "Raporti u caktua me sukses.", ok: true },
  not_found: { text: "Raporti nuk ekziston.", ok: false },
  closed: {
    text: "Raporti është i mbyllur (i zgjidhur ose i refuzuar).",
    ok: false,
  },
  not_staff: { text: "Përdoruesi i zgjedhur nuk është staf.", ok: false },
  same: { text: "Raporti është tashmë i caktuar te ky staf.", ok: false },
  invalid: { text: "Kërkesë e pavlefshme.", ok: false },
};

export default async function AdminReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; status?: string; msg?: string }>;
}) {
  await requireRole(["admin"]);

  const params = await searchParams;
  const categoryNumber = Number(params.category);
  const categoryId =
    Number.isInteger(categoryNumber) && categoryNumber > 0
      ? categoryNumber
      : null;
  const status =
    params.status && ALL_STATUSES.includes(params.status)
      ? params.status
      : null;
  const message =
    params.msg && Object.hasOwn(messages, params.msg)
      ? messages[params.msg]
      : undefined;

  const [categories, reports, staff] = await Promise.all([
    getCategories(),
    getAdminReports({ categoryId, status }),
    getStaffMembers(),
  ]);

  return (
    <main className="wide">
      <h1>Raportet</h1>
      <p>
        <Link href="/admin" className="back">
          ← Kthehu te paneli
        </Link>
      </p>

      {message &&
        (message.ok ? (
          <p role="status" className="notice">
            {message.text}
          </p>
        ) : (
          <p role="alert">{message.text}</p>
        ))}

      <form action="/admin/reports" method="get" className="filters">
        <div>
          <label htmlFor="category">Kategoria</label>
          <select
            id="category"
            name="category"
            defaultValue={categoryId ? String(categoryId) : ""}
          >
            <option value="">Të gjitha</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="status">Statusi</label>
          <select id="status" name="status" defaultValue={status ?? ""}>
            <option value="">Të gjitha</option>
            {ALL_STATUSES.map((s) => (
              <option key={s} value={s}>
                {statusLabels[s]}
              </option>
            ))}
          </select>
        </div>

        <button type="submit">Filtro</button>
      </form>

      <p>
        U gjetën <strong>{reports.length}</strong> raporte.
      </p>

      {staff.length === 0 && (
        <p className="muted">
          Nuk ka staf ende. Ngrije një përdorues te roli &quot;Staf
          përgjegjës&quot; nga faqja e përdoruesve.
        </p>
      )}

      {reports.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Nr.</th>
              <th>Foto</th>
              <th>Kategoria</th>
              <th>Përshkrimi</th>
              <th>Raportuesi</th>
              <th>Statusi</th>
              <th>Caktuar te</th>
              <th>Cakto</th>
              <th>Data</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {reports.map((r) => (
              <tr key={r.id}>
                <td>
                  <Link href={`/reports/${r.id}`}>{r.id}</Link>
                </td>
                <td>
                  {r.photoPath ? (
                    <a href={`/uploads/${r.photoPath}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={`/uploads/${r.photoPath}`}
                        alt="Foto e problemit"
                        width={70}
                      />
                    </a>
                  ) : (
                    "-"
                  )}
                </td>
                <td>{r.categoryName}</td>
                <td>{r.description}</td>
                <td>
                  {r.reporterName}
                  <br />
                  <span className="muted">{r.reporterEmail}</span>
                </td>
                <td>
                  <span className={`badge badge-${r.status}`}>
                    {statusLabels[r.status] ?? r.status}
                  </span>
                </td>
                <td>{r.assignedName ?? "-"}</td>
                <td>
                  {ASSIGNABLE_STATUSES.includes(r.status) &&
                  staff.length > 0 ? (
                    <form action={assignReportAction} className="inline-form">
                      <input type="hidden" name="reportId" value={r.id} />
                      <select
                        name="staffId"
                        required
                        defaultValue=""
                        aria-label="Stafi"
                      >
                        <option value="" disabled>
                          Zgjidhni stafin
                        </option>
                        {staff.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.fullName}
                          </option>
                        ))}
                      </select>
                      <button type="submit">Cakto</button>
                    </form>
                  ) : (
                    "-"
                  )}
                </td>
                <td>
                  <Link
                    href={`/reports/${r.id}`}
                    className="button secondary small"
                  >
                    Detaje
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
