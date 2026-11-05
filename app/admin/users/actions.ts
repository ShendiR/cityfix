"use server";

import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { changeUserRole, isRole } from "@/lib/users";

export async function updateRole(formData: FormData) {
  const admin = await requireRole(["admin"]);

  const userId = Number(formData.get("userId"));
  const role = String(formData.get("role") ?? "");

  if (!Number.isInteger(userId) || userId < 1 || !isRole(role)) {
    redirect("/admin/users?msg=invalid");
  }

  const result = await changeUserRole(admin.id, userId, role);
  if ("error" in result) {
    redirect(`/admin/users?msg=${result.error}`);
  }

  redirect("/admin/users?msg=ok");
}
