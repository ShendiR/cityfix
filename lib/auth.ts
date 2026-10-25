import { redirect } from "next/navigation";
import { getCurrentUser, type CurrentUser, type Role } from "@/lib/session";

export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  return user;
}

export async function requireRole(roles: Role[]): Promise<CurrentUser> {
  const user = await requireUser();
  if (!roles.includes(user.role)) {
    redirect("/no-access");
  }

  return user;
}
