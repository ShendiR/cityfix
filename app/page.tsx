import Link from "next/link";
import { getCurrentUser } from "@/lib/session";

export default async function Home() {
  const user = await getCurrentUser();

  return (
    <main>
      <h1>CityFix</h1>
      <p className="lead">
        Raportoni gropa, mbeturina, ndriçim të prishur dhe probleme të tjera
        urbane. Ndiqni zgjidhjen e tyre hap pas hapi.
      </p>

      {!user && (
        <div className="actions">
          <Link href="/register" className="button">
            Regjistrohu
          </Link>
          <Link href="/login" className="button secondary">
            Kyçu
          </Link>
        </div>
      )}

      {user?.role === "citizen" && (
        <div className="actions">
          <Link href="/reports/new" className="button">
            Raporto një problem
          </Link>
          <Link href="/reports" className="button secondary">
            Raportet e mia
          </Link>
        </div>
      )}
    </main>
  );
}
