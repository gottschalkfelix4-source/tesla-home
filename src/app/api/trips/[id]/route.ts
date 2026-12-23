import { getTrip } from "@/lib/db";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const trip = getTrip(id);
  if (!trip) return Response.json({ error: "Fahrt nicht gefunden" }, { status: 404 });
  return Response.json(trip);
}
