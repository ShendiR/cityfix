import { getAssignedReports } from "@/lib/assignments";
import { requireRole } from "@/lib/auth";
import { statusLabels } from "@/lib/labels";

export default async function StaffPage() {
  const user = await requireRole(["staff"]);
  const reports = await getAssignedReports(user.id);

  return (
    <main className="wide">
      <h1>Paneli i stafit</h1>
      <p className="lead">Mirë se vini, {user.fullName}.</p>

      <h2>Raportet e caktuara për ju ({reports.length})</h2>

      {reports.length === 0 ? (
        <p>Nuk keni raporte të caktuara ende.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Nr.</th>
              <th>Foto</th>
              <th>Kategoria</th>
              <th>Përshkrimi</th>
              <th>Raportuesi</th>
              <th>Vendndodhja</th>
              <th>Statusi</th>
              <th>Përditësuar</th>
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
                <td>{r.reporterName}</td>
                <td>
                  <a
                    href={`https://www.openstreetmap.org/?mlat=${r.lat}&mlon=${r.lng}#map=18/${r.lat}/${r.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Shiko në hartë
                  </a>
                </td>
                <td>
                  <span className={`badge badge-${r.status}`}>
                    {statusLabels[r.status] ?? r.status}
                  </span>
                </td>
                <td>{r.updatedAt.toLocaleDateString("sq-AL")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
