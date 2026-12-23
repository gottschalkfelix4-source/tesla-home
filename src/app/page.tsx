import Link from "next/link";
import { BatteryCharging, Gauge, Lock, Thermometer } from "lucide-react";
import { MapView } from "@/components/MapView";
import { getConnectionStatus, getStats, getVehicle, listTrips } from "@/lib/db";
import { formatDate, formatKm, formatTemp } from "@/lib/format";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const vehicle = getVehicle();
  const stats = getStats();
  const connection = getConnectionStatus();
  const trips = listTrips().slice(0, 3);
  const lastRoute = listTrips()[0]?.points.map((point) => [point.lon, point.lat] as [number, number]);

  return (
    <main className="relative min-h-screen">
      <div className="absolute inset-0 lg:left-0">
        <MapView
          center={{ lat: vehicle.lat, lon: vehicle.lon }}
          route={lastRoute}
          markers={[{ lat: vehicle.lat, lon: vehicle.lon, label: vehicle.name }]}
          className="h-[58vh] w-full lg:h-screen"
        />
      </div>

      <div className="relative z-10 px-4 pt-[50vh] lg:ml-auto lg:flex lg:min-h-screen lg:w-[420px] lg:flex-col lg:justify-end lg:px-6 lg:pb-8 lg:pt-8">
        <section className="card p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-extrabold text-[var(--muted)]">
                {connection.mode === "live" ? "Live verbunden" : "Demo-Modus"}
              </p>
              <h1 className="text-3xl font-extrabold">{vehicle.name}</h1>
              <p className="font-bold text-[var(--muted)]">{vehicle.model}</p>
            </div>
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--purple)] text-xl font-extrabold text-white">
              {vehicle.battery}%
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-[var(--bg)] p-3">
              <p className="flex items-center gap-2 text-xs font-extrabold text-[var(--muted)]">
                <BatteryCharging size={14} /> Reichweite
              </p>
              <p className="mt-1 text-lg font-extrabold">{formatKm(vehicle.rangeKm)}</p>
            </div>
            <div className="rounded-2xl bg-[var(--bg)] p-3">
              <p className="flex items-center gap-2 text-xs font-extrabold text-[var(--muted)]">
                <Gauge size={14} /> Kilometerstand
              </p>
              <p className="mt-1 text-lg font-extrabold">{formatKm(vehicle.odometerKm)}</p>
            </div>
            <div className="rounded-2xl bg-[var(--bg)] p-3">
              <p className="flex items-center gap-2 text-xs font-extrabold text-[var(--muted)]">
                <Thermometer size={14} /> Innen / Außen
              </p>
              <p className="mt-1 text-lg font-extrabold">
                {formatTemp(vehicle.insideTemp)} · {formatTemp(vehicle.outsideTemp)}
              </p>
            </div>
            <div className="rounded-2xl bg-[var(--bg)] p-3">
              <p className="flex items-center gap-2 text-xs font-extrabold text-[var(--muted)]">
                <Lock size={14} /> Status
              </p>
              <p className="mt-1 text-lg font-extrabold">{vehicle.locked ? "Verriegelt" : "Offen"}</p>
            </div>
          </div>
        </section>

        <section className="card mt-4 p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-extrabold">Letzte Fahrten</h2>
            <Link href="/trips" className="text-sm font-extrabold text-[var(--purple)]">
              Alle
            </Link>
          </div>
          <div className="space-y-3">
            {trips.map((trip) => (
              <Link key={trip.id} href={`/trips/${trip.id}`} className="block rounded-2xl bg-[var(--bg)] p-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-extrabold">{trip.title}</p>
                    <p className="text-sm font-bold text-[var(--muted)]">{formatDate(trip.startedAt)}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-extrabold">{formatKm(trip.distanceKm)}</p>
                    <p className="text-sm font-bold text-[var(--muted)]">{trip.avgConsumption} kWh/100km</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
          <p className="mt-4 text-sm font-bold text-[var(--muted)]">
            {stats.trips} Fahrten · {formatKm(stats.distanceKm)} · Ø {stats.avgConsumption} kWh/100km
          </p>
        </section>
      </div>
    </main>
  );
}
