"use server";

import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { assignReport } from "@/lib/assignments";

export async function assignReportAction(formData: FormData) {
  const admin = await requireRole(["admin"]);

  const reportId = Number(formData.get("reportId"));
  const staffId = Number(formData.get("staffId"));

  if (
    !Number.isInteger(reportId) ||
    reportId < 1 ||
    !Number.isInteger(staffId) ||
    staffId < 1
  ) {
    redirect("/admin/reports?msg=invalid");
  }

  const result = await assignReport(admin.id, reportId, staffId);
  if ("error" in result) {
    redirect(`/admin/reports?msg=${result.error}`);
  }

  redirect("/admin/reports?msg=ok");
}
