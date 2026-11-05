import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { getReportsByUser } from "@/lib/reports";
import { statusLabels } from "@/lib/labels";

export default async function MyReportsPage() {
  const user = await requireRole(["citizen"]);
  const reports = await getReportsByUser(user.id);

  return (
    <main className="wide">
      <h1>Raportet e mia</h1>
      <p>
        <Link href="/reports/new" className="button">
          Raporto një problem të ri
        </Link>
      </p>

      {reports.length === 0 ? (
        <p>Nuk keni raportuar ende asnjë problem.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Nr.</th>
              <th>Foto</th>
              <th>Kategoria</th>
              <th>Përshkrimi</th>
              <th>Statusi</th>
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
                        width={80}
                      />
                    </a>
                  ) : (
                    "-"
                  )}
                </td>
                <td>{r.categoryName}</td>
                <td>{r.description}</td>
                <td>
                  <span className={`badge badge-${r.status}`}>
                    {statusLabels[r.status] ?? r.status}
                  </span>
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
