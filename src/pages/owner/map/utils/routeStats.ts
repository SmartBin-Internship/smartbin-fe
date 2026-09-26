/** Haversine distance in kilometres between two [lat, lng] points. */
export function haversineKm(a: [number, number], b: [number, number]): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b[0] - a[0]);
  const dLng = toRad(b[1] - a[1]);
  const lat1 = toRad(a[0]);
  const lat2 = toRad(b[0]);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Total route distance along a polyline, in km. */
export function totalRouteKm(positions: [number, number][]): number {
  let sum = 0;
  for (let i = 1; i < positions.length; i++) {
    sum += haversineKm(positions[i - 1], positions[i]);
  }
  return sum;
}

/** Rough travel time estimate. Assumes avg 22 km/h in city traffic + 3 min per stop. */
export function estimateRouteMinutes(km: number, stops: number): number {
  const driveMin = (km / 22) * 60;
  const stopMin = stops * 3;
  return Math.max(1, Math.round(driveMin + stopMin));
}
