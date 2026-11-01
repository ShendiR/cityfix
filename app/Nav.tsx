import Link from "next/link";
import { roleLabels } from "@/lib/labels";
import { getCurrentUser } from "@/lib/session";
import { logout } from "./logout/actions";

export default async function Nav() {
  const user = await getCurrentUser();

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href="/" className="brand">
          CityFix
        </Link>

        <nav>
          <Link href="/map">Harta</Link>
          {user ? (
            <>
              {user.role === "citizen" && (
                <>
                  <Link href="/reports">Raportet e mia</Link>
                  <Link href="/reports/new">Raporto një problem</Link>
                </>
              )}
              {user.role === "staff" && (
                <Link href="/staff">Paneli i stafit</Link>
              )}
              {user.role === "admin" && (
                <Link href="/admin">Paneli i administratorit</Link>
              )}
              <span className="user-info">
                {user.fullName} · {roleLabels[user.role]}
              </span>
              <form action={logout}>
                <button type="submit" className="link-button">
                  Dil
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login">Kyçu</Link>
              <Link href="/register">Regjistrohu</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
