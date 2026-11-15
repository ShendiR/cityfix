import { canViewReport, getReportDetails } from "@/lib/details";
import { canSend, getMessages } from "@/lib/messages";
import { getCurrentUser } from "@/lib/session";

export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/reports/[id]/messages">,
) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Duhet të kyçeni." }, { status: 401 });
  }

  const { id } = await ctx.params;
  const reportId = Number(id);
  if (!Number.isInteger(reportId) || reportId < 1) {
    return Response.json({ error: "Nuk u gjet." }, { status: 404 });
  }

  const report = await getReportDetails(reportId);
  if (!report || !canViewReport(user, report)) {
    return Response.json({ error: "Nuk u gjet." }, { status: 404 });
  }

  const messages = await getMessages(reportId);
  return Response.json({ messages, canSend: canSend(user, report) });
}
