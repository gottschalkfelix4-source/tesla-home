import { StatsBars } from "@/components/Charts";
import { getStats, listTrips } from "@/lib/db";
import { formatKm, formatKwh, formatTemp } from "@/lib/format";

export const dynamic = "force-dynamic";

export default function StatsPage() {
  const stats = getStats();
  const series = listTrips()
    .slice()
    .reverse()
    .map((trip) => ({
      title: trip.title,
      consumption: trip.avgConsumption,
      distanceKm: trip.distanceKm,
    }));

  return (
    <main className="px-4 py-6 lg:px-8">
      <p className="text-sm font-extrabold text-[var(--muted)]">Auswertung</p>
      <h1 className="text-3xl font-extrabold">Durchschnittswerte</h1>

      <section className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Fahrten" value={String(stats.trips)} />
        <Stat label="Strecke" value={formatKm(stats.distanceKm)} />
        <Stat label="Energie" value={formatKwh(stats.energyKwh)} />
        <Stat label="Ø Verbrauch" value={`${stats.avgConsumption} kWh/100km`} />
        <Stat label="Ø Tempo" value={`${stats.avgSpeed} km/h`} />
        <Stat label="Ø außen" value={formatTemp(stats.avgOutsideTemp)} />
        <Stat label="Ø innen" value={formatTemp(stats.avgInsideTemp)} />
        <Stat label="Anstieg" value={`${stats.elevationGain} m`} />
      </section>

      <section className="card mt-4 p-5">
        <h2 className="mb-3 text-lg font-extrabold">Verbrauch und Distanz je Fahrt</h2>
        <StatsBars data={series} />
      </section>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-4">
      <p className="text-xs font-extrabold text-[var(--muted)]">{label}</p>
      <p className="mt-1 text-xl font-extrabold">{value}</p>
    </div>
  );
}
