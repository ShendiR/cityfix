import { subscribeToChat } from "@/lib/chat-events";
import { canViewReport, getReportDetails } from "@/lib/details";
import { getCurrentUser } from "@/lib/session";

const HEARTBEAT_MS = 25000;

export async function GET(
  request: Request,
  ctx: RouteContext<"/api/reports/[id]/stream">,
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

  const encoder = new TextEncoder();
  let closed = false;
  let stop = () => {
    closed = true;
  };

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (text: string) => {
        if (!closed) {
          controller.enqueue(encoder.encode(text));
        }
      };
      const close = () => {
        if (!closed) {
          stop();
          controller.close();
        }
      };

      const unsubscribe = await subscribeToChat(
        reportId,
        () => send("data: changed\n\n"),
        close,
      );
      const heartbeat = setInterval(() => send(": ping\n\n"), HEARTBEAT_MS);

      stop = () => {
        closed = true;
        clearInterval(heartbeat);
        unsubscribe();
      };

      request.signal.addEventListener("abort", close);
      if (request.signal.aborted) {
        close();
      }
      send(": connected\n\n");
    },
    cancel() {
      stop();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
    },
  });
}
