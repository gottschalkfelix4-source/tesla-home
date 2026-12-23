import { listTrips } from "@/lib/db";

export async function GET() {
  return Response.json(
    listTrips().map(({ points, ...trip }) => ({
      ...trip,
      preview: points.filter((_, index) => index % 6 === 0).map((point) => [point.lon, point.lat]),
    })),
  );
}
