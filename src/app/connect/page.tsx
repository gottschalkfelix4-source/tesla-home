import { ConnectForm } from "@/components/ConnectForm";
import { getConnectionStatus } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function ConnectPage() {
  const connection = getConnectionStatus();
  return (
    <main className="px-4 py-6 lg:px-8">
      <p className="text-sm font-extrabold text-[var(--muted)]">Anbindung</p>
      <h1 className="text-3xl font-extrabold">Tesla verbinden</h1>
      <p className="mt-2 max-w-2xl font-bold text-[var(--muted)]">
        Hinterlege Client-ID, Secret und Refresh-Token aus der Tesla Fleet API. Ohne Zugangsdaten läuft das
        Dashboard mit lokalen Demodaten.
      </p>
      <div className="mt-6 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <ConnectForm initial={connection} />
        <aside className="card p-5">
          <h2 className="text-lg font-extrabold">Umgebungsvariablen</h2>
          <ul className="mt-3 space-y-2 text-sm font-bold text-[var(--muted)]">
            <li>TESLA_CLIENT_ID</li>
            <li>TESLA_CLIENT_SECRET</li>
            <li>TESLA_REFRESH_TOKEN</li>
            <li>TESLA_ACCESS_TOKEN optional</li>
            <li>TESLA_REGION eu, na oder apac</li>
            <li>TESLA_VIN optional</li>
            <li>DATA_DIR für persistente Daten</li>
          </ul>
        </aside>
      </div>
    </main>
  );
}
