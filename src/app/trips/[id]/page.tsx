import { notFound } from "next/navigation";
import { BatteryChart, ElevationChart, TempChart } from "@/components/Charts";
import { MapView } from "@/components/MapView";
import { getTrip } from "@/lib/db";
import { formatDate, formatKm, formatKwh, formatTemp } from "@/lib/format";

export default async function TripDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const trip = getTrip(id);
  if (!trip) notFound();

  const route = trip.points.map((point) => [point.lon, point.lat] as [number, number]);
  const start = trip.points[0];
  const end = trip.points[trip.points.length - 1];

  return (
    <main className="px-4 py-6 lg:px-8">
      <p className="text-sm font-extrabold text-[var(--muted)]">{formatDate(trip.startedAt)}</p>
      <h1 className="text-3xl font-extrabold">{trip.title}</h1>
      <p className="mt-1 font-bold text-[var(--muted)]">
        {trip.startPlace} → {trip.endPlace}
      </p>

      <section className="card mt-5 overflow-hidden">
        <MapView
          center={{ lat: start.lat, lon: start.lon }}
          route={route}
          markers={[
            { lat: start.lat, lon: start.lon, label: trip.startPlace },
            { lat: end.lat, lon: end.lon, label: trip.endPlace },
          ]}
          className="h-[340px] w-full"
        />
      </section>

      <section className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Strecke" value={formatKm(trip.distanceKm)} />
        <Stat label="Energie" value={formatKwh(trip.energyKwh)} />
        <Stat label="Ø Verbrauch" value={`${trip.avgConsumption} kWh/100km`} />
        <Stat label="Ø Tempo" value={`${trip.avgSpeed} km/h`} />
        <Stat label="Akku" value={`${trip.startBattery}% → ${trip.endBattery}%`} />
        <Stat label="Dauer" value={`${trip.durationMin} min`} />
        <Stat label="Außen" value={`${formatTemp(trip.minOutsideTemp)} – ${formatTemp(trip.maxOutsideTemp)}`} />
        <Stat label="Höhe" value={`+${trip.elevationGain} / -${trip.elevationLoss} m`} />
      </section>

      <section className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="card p-5">
          <h2 className="mb-3 text-lg font-extrabold">Höhenprofil</h2>
          <ElevationChart points={trip.points} />
        </div>
        <div className="card p-5">
          <h2 className="mb-3 text-lg font-extrabold">Akkuverbrauch</h2>
          <BatteryChart points={trip.points} />
        </div>
        <div className="card p-5 lg:col-span-2">
          <h2 className="mb-3 text-lg font-extrabold">Temperaturen</h2>
          <TempChart points={trip.points} />
        </div>
      </section>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-4">
      <p className="text-xs font-extrabold text-[var(--muted)]">{label}</p>
      <p className="mt-1 text-lg font-extrabold">{value}</p>
    </div>
  );
}
