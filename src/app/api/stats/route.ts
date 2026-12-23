import { getStats, listTrips } from "@/lib/db";

export async function GET() {
  return Response.json({
    stats: getStats(),
    series: listTrips()
      .slice()
      .reverse()
      .map((trip) => ({
        id: trip.id,
        title: trip.title,
        date: trip.startedAt,
        distanceKm: trip.distanceKm,
        energyKwh: trip.energyKwh,
        consumption: trip.avgConsumption,
        outsideTemp: Number(((trip.minOutsideTemp + trip.maxOutsideTemp) / 2).toFixed(1)),
        elevationGain: trip.elevationGain,
      })),
  });
}
