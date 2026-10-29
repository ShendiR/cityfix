export function parseCoordinates(
  latRaw: string,
  lngRaw: string,
): { lat: number; lng: number } | null {
  const lat = Number(latRaw);
  const lng = Number(lngRaw);

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return null;
  }

  if (lat < 41.8 || lat > 43.3 || lng < 19.9 || lng > 21.9) {
    return null;
  }

  return { lat, lng };
}
