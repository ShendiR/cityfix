"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { changeStatus } from "@/lib/details";
import { sendMessage, type SendMessageResult } from "@/lib/messages";

export async function changeStatusAction(formData: FormData) {
  const user = await requireUser();

  const reportId = Number(formData.get("reportId"));
  const newStatus = String(formData.get("status") ?? "");
  const note = String(formData.get("note") ?? "");

  if (!Number.isInteger(reportId) || reportId < 1) {
    redirect("/");
  }

  const result = await changeStatus(user, reportId, newStatus, note);
  if ("error" in result) {
    redirect(`/reports/${reportId}?msg=${result.error}`);
  }

  redirect(`/reports/${reportId}?msg=ok`);
}

export async function sendMessageAction(
  reportId: number,
  text: string,
): Promise<SendMessageResult> {
  const user = await requireUser();

  if (
    typeof reportId !== "number" ||
    !Number.isInteger(reportId) ||
    reportId < 1 ||
    typeof text !== "string"
  ) {
    return { error: "not_found" };
  }

  return sendMessage(user, reportId, text);
}
