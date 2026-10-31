import { getCurrentUser } from "@/lib/session";

type NominatimResult = { display_name: string; lat: string; lon: string };

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Duhet të kyçeni." }, { status: 401 });
  }
  if (user.role !== "citizen") {
    return Response.json({ error: "Nuk keni qasje." }, { status: 403 });
  }

  const q = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (q.length < 3 || q.length > 100) {
    return Response.json({ results: [] });
  }

  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("q", q);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("limit", "5");
  url.searchParams.set("countrycodes", "xk");
  url.searchParams.set("accept-language", "sq");

  try {
    const response = await fetch(url, {
      headers: { "User-Agent": "CityFix-thesis-project/0.1 (student project)" },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) {
      return Response.json(
        { error: "Kërkimi nuk është i disponueshëm tani." },
        { status: 502 },
      );
    }
    const data = (await response.json()) as NominatimResult[];
    return Response.json({
      results: data.map((item) => ({
        label: item.display_name,
        lat: Number(item.lat),
        lng: Number(item.lon),
      })),
    });
  } catch {
    return Response.json(
      { error: "Kërkimi nuk është i disponueshëm tani." },
      { status: 502 },
    );
  }
}
