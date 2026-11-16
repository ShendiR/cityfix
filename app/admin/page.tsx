import Link from "next/link";
import { getAdminCounts } from "@/lib/admin";
import { requireRole } from "@/lib/auth";

export default async function AdminPage() {
  const user = await requireRole(["admin"]);
  const counts = await getAdminCounts();

  return (
    <main className="wide">
      <h1>Paneli i administratorit</h1>
      <p className="lead">Mirë se vini, {user.fullName}.</p>

      <div className="stats">
        <div className="stat">
          <strong>{counts.reports}</strong>
          Raporte gjithsej
        </div>
        <div className="stat">
          <strong>{counts.pending}</strong>
          Në pritje të shqyrtimit
        </div>
        <div className="stat">
          <strong>{counts.users}</strong>
          Përdorues
        </div>
      </div>

      <div className="actions">
        <Link href="/admin/reports" className="button">
          Menaxho raportet
        </Link>
        <Link href="/admin/users" className="button secondary">
          Menaxho përdoruesit
        </Link>
        <Link href="/admin/stats" className="button secondary">
          Statistikat
        </Link>
      </div>
    </main>
  );
}
