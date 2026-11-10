import { getCurrentUser } from "@/lib/session";
import { findSimilarReports } from "@/lib/similar";
import { parseCoordinates } from "@/lib/validation";

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Duhet të kyçeni." }, { status: 401 });
  }
  if (user.role !== "citizen") {
    return Response.json({ error: "Nuk keni qasje." }, { status: 403 });
  }

  const params = new URL(request.url).searchParams;
  const categoryId = Number(params.get("category"));
  const coords = parseCoordinates(
    params.get("lat") ?? "",
    params.get("lng") ?? "",
  );

  if (!Number.isInteger(categoryId) || categoryId < 1 || !coords) {
    return Response.json({ error: "Të dhëna të pavlefshme." }, { status: 400 });
  }

  const results = await findSimilarReports(categoryId, coords.lat, coords.lng);
  return Response.json({ results });
}
