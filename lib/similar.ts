import { pool } from "@/lib/db";

export const SIMILAR_RADIUS_METERS = 200;

export type SimilarReport = {
  id: number;
  description: string;
  status: string;
  createdAt: string;
  meters: number;
  lat: number;
  lng: number;
};

export async function findSimilarReports(
  categoryId: number,
  lat: number,
  lng: number,
): Promise<SimilarReport[]> {
  const result = await pool.query<{
    id: number;
    description: string;
    status: string;
    created_at: Date;
    meters: number;
    lat: number;
    lng: number;
  }>(
    `WITH p AS (
       SELECT ST_SetSRID(ST_MakePoint($3, $2), 4326)::geography AS point
     )
     SELECT r.id, r.description, r.status, r.created_at,
            ST_Y(r.location::geometry) AS lat,
            ST_X(r.location::geometry) AS lng,
            ST_Distance(r.location, p.point) AS meters
     FROM reports r
     CROSS JOIN p
     WHERE r.category_id = $1
       AND r.status <> 'rejected'
       AND ST_DWithin(r.location, p.point, $4)
     ORDER BY meters
     LIMIT 5`,
    [categoryId, lat, lng, SIMILAR_RADIUS_METERS],
  );

  return result.rows.map((row) => ({
    id: row.id,
    description:
      row.description.length > 120
        ? `${row.description.slice(0, 120)}...`
        : row.description,
    status: row.status,
    createdAt: row.created_at.toISOString(),
    meters: Math.round(row.meters),
    lat: row.lat,
    lng: row.lng,
  }));
}
