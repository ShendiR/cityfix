import Link from "next/link";
import { getCurrentUser, type Role } from "@/lib/session";
import { logout } from "./logout/actions";

const roleLabels: Record<Role, string> = {
  citizen: "Qytetar",
  staff: "Staf përgjegjës",
  admin: "Administrator",
};

export default async function Home() {
  const user = await getCurrentUser();

  return (
    <main>
      <h1>CityFix</h1>
      <p>Platformë për raportimin dhe menaxhimin e problemeve urbane.</p>

      {user ? (
        <>
          <p>
            Mirë se vini, {user.fullName} ({roleLabels[user.role]}).
          </p>
          {user.role === "citizen" && (
            <p>
              <Link href="/reports">Raportet e mia</Link> ·{" "}
              <Link href="/reports/new">Raporto një problem</Link>
            </p>
          )}
          {user.role === "staff" && <Link href="/staff">Paneli i stafit</Link>}
          {user.role === "admin" && (
            <Link href="/admin">Paneli i administratorit</Link>
          )}
          <form action={logout}>
            <button type="submit">Dil</button>
          </form>
        </>
      ) : (
        <p>
          <Link href="/login">Kyçu</Link> ose{" "}
          <Link href="/register">regjistrohu</Link>.
        </p>
      )}
    </main>
  );
}
