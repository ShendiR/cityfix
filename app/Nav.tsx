import { roleLabels } from "@/lib/labels";
import { countUnread } from "@/lib/notifications";
import { getCurrentUser, type Role } from "@/lib/session";
import NavMenu, { type NavLink } from "./NavMenu";

function linksFor(role: Role | null): NavLink[] {
  const map = { href: "/map", label: "Harta" };

  if (role === "citizen") {
    return [
      map,
      { href: "/reports", label: "Raportet e mia" },
      { href: "/reports/new", label: "Raporto problem", cta: true },
    ];
  }
  if (role === "staff") {
    return [map, { href: "/staff", label: "Raportet e caktuara" }];
  }
  if (role === "admin") {
    return [
      map,
      { href: "/admin", label: "Paneli" },
      { href: "/admin/reports", label: "Raportet" },
      { href: "/admin/users", label: "Përdoruesit" },
      { href: "/admin/stats", label: "Statistikat" },
    ];
  }
  return [map];
}

export default async function Nav() {
  const user = await getCurrentUser();
  const unread = user ? await countUnread(user.id) : 0;

  return (
    <NavMenu
      links={linksFor(user?.role ?? null)}
      user={
        user ? { name: user.fullName, roleLabel: roleLabels[user.role] } : null
      }
      unread={unread}
    />
  );
}
