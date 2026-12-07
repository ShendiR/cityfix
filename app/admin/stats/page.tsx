import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { statusLabels } from "@/lib/labels";
import { getStats } from "@/lib/stats";

type BarRow = { label: string; total: number };

function Bars({ rows }: { rows: BarRow[] }) {
  const max = Math.max(1, ...rows.map((row) => row.total));
  return (
    <div className="bars">
      {rows.map((row) => (
        <div className="bar-row" key={row.label}>
          <span className="bar-label">{row.label}</span>
          <span className="bar-track">
            <span
              className="bar-fill"
              style={{ width: `${(row.total / max) * 100}%` }}
            />
          </span>
          <span className="bar-value">{row.total}</span>
        </div>
      ))}
    </div>
  );
}

function formatDuration(hours: number | null): string {
  if (hours === null) {
    return "-";
  }
  if (hours < 1) {
    return "më pak se 1 orë";
  }
  if (hours < 48) {
    return `${Math.round(hours)} orë`;
  }
  return `${(hours / 24).toFixed(1)} ditë`;
}

function formatMonth(month: string): string {
  const [year, number] = month.split("-");
  return `${number}.${year}`;
}

export default async function StatsPage() {
  await requireRole(["admin"]);
  const stats = await getStats();

  return (
    <main className="wide">
      <h1>Statistikat</h1>

      <div className="stats">
        <div className="stat">
          <strong>{stats.total}</strong>
          Raporte gjithsej
        </div>
        <div className="stat">
          <strong>{stats.open}</strong>
          Të hapura
        </div>
        <div className="stat">
          <strong>{stats.resolved}</strong>
          Të zgjidhura
        </div>
        <div className="stat">
          <strong>{stats.rejected}</strong>
          Të refuzuara
        </div>
        <div className="stat">
          <strong>{formatDuration(stats.avgResolveHours)}</strong>
          Koha mesatare e zgjidhjes
        </div>
      </div>

      <div className="stats-grid">
        <section>
          <h2>Sipas statusit</h2>
          <Bars
            rows={stats.byStatus.map((row) => ({
              label: statusLabels[row.status] ?? row.status,
              total: row.total,
            }))}
          />
        </section>

        <section>
          <h2>Sipas kategorisë</h2>
          <Bars
            rows={stats.byCategory.map((row) => ({
              label: row.name,
              total: row.total,
            }))}
          />
        </section>

        <section>
          <h2>6 muajt e fundit</h2>
          <Bars
            rows={stats.byMonth.map((row) => ({
              label: formatMonth(row.month),
              total: row.total,
            }))}
          />
        </section>

        <section>
          <h2>Ngarkesa e stafit</h2>
          {stats.staffLoad.length === 0 ? (
            <p>Nuk ka staf.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Stafi</th>
                  <th>Në trajtim</th>
                  <th>Të zgjidhura</th>
                </tr>
              </thead>
              <tbody>
                {stats.staffLoad.map((row) => (
                  <tr key={row.name}>
                    <td>{row.name}</td>
                    <td>{row.open}</td>
                    <td>{row.resolved}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>

      <p>
        <Link href="/admin" className="back">
          ← Kthehu te paneli
        </Link>
      </p>
    </main>
  );
}
