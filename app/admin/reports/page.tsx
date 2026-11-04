import Link from "next/link";
import { getAdminReports } from "@/lib/admin";
import { requireRole } from "@/lib/auth";
import { getCategories } from "@/lib/categories";
import { statusLabels } from "@/lib/labels";

const ALL_STATUSES = [
  "submitted",
  "accepted",
  "in_progress",
  "resolved",
  "rejected",
];

export default async function AdminReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; status?: string }>;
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

  const [categories, reports] = await Promise.all([
    getCategories(),
    getAdminReports({ categoryId, status }),
  ]);

  return (
    <main className="wide">
      <h1>Raportet</h1>
      <p>
        <Link href="/admin">← Kthehu te paneli</Link>
      </p>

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
              <th>Data</th>
            </tr>
          </thead>
          <tbody>
            {reports.map((r) => (
              <tr key={r.id}>
                <td>{r.id}</td>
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
                <td>{r.createdAt.toLocaleDateString("sq-AL")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
