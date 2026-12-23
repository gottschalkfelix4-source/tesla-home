import Link from "next/link";
import { listTrips } from "@/lib/db";
import { formatDate, formatKm } from "@/lib/format";

export const dynamic = "force-dynamic";

export default function TripsPage() {
  const trips = listTrips();

  return (
    <main className="px-4 py-6 lg:px-8">
      <p className="text-sm font-extrabold text-[var(--muted)]">Historie</p>
      <h1 className="text-3xl font-extrabold">Gefahrene Strecken</h1>
      <div className="mt-6 grid gap-4">
        {trips.map((trip) => (
          <Link key={trip.id} href={`/trips/${trip.id}`} className="card block p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold">{trip.title}</h2>
                <p className="font-bold text-[var(--muted)]">
                  {trip.startPlace} → {trip.endPlace}
                </p>
                <p className="mt-1 text-sm font-bold text-[var(--muted)]">{formatDate(trip.startedAt)}</p>
              </div>
              <span className="chip bg-[var(--bg)] text-[var(--purple)]">{formatKm(trip.distanceKm)}</span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
              <Metric label="Verbrauch" value={`${trip.avgConsumption} kWh/100km`} />
              <Metric label="Akku" value={`${trip.startBattery}% → ${trip.endBattery}%`} />
              <Metric label="Ø Tempo" value={`${trip.avgSpeed} km/h`} />
              <Metric label="Höhe" value={`+${trip.elevationGain} m`} />
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-[var(--bg)] p-3">
      <p className="text-xs font-extrabold text-[var(--muted)]">{label}</p>
      <p className="mt-1 font-extrabold">{value}</p>
    </div>
  );
}
