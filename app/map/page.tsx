import { getCategories } from "@/lib/categories";
import { statusLabels } from "@/lib/labels";
import { getPublicReports } from "@/lib/reports";
import MapLoader from "./MapLoader";

const PUBLIC_STATUSES = [
  "submitted",
  "assigned",
  "accepted",
  "in_progress",
  "resolved",
];

export default async function MapPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; status?: string }>;
}) {
  const params = await searchParams;

  const categoryNumber = Number(params.category);
  const categoryId =
    Number.isInteger(categoryNumber) && categoryNumber > 0
      ? categoryNumber
      : null;
  const status =
    params.status && PUBLIC_STATUSES.includes(params.status)
      ? params.status
      : null;

  const [categories, reports] = await Promise.all([
    getCategories(),
    getPublicReports({ categoryId, status }),
  ]);

  return (
    <main className="wide">
      <h1>Harta e raporteve</h1>

      <form action="/map" method="get" className="filters">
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
            {PUBLIC_STATUSES.map((s) => (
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

      <MapLoader reports={reports} />

      <p className="legend">
        {PUBLIC_STATUSES.map((s) => (
          <span key={s} className={`badge badge-${s}`}>
            {statusLabels[s]}
          </span>
        ))}
      </p>
    </main>
  );
}
