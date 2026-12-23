import { getConnectionStatus, getStats, getVehicle, listTrips } from "@/lib/db";

export async function GET() {
  const trips = listTrips();
  return Response.json({
    vehicle: getVehicle(),
    stats: getStats(),
    connection: getConnectionStatus(),
    recentTrips: trips.slice(0, 4).map(({ points, ...trip }) => trip),
  });
}
