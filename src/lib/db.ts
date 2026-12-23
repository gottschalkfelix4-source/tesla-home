import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { dataDir } from "./config";
import { demoTrips, demoVehicle } from "./demo";
import type { ConnectionStatus, DashboardStats, Trip, VehicleState } from "./types";

type TokenRow = {
  client_id: string | null;
  client_secret: string | null;
  refresh_token: string | null;
  access_token: string | null;
  region: string | null;
  vin: string | null;
};

let db: DatabaseSync | null = null;

function ensureDir() {
  fs.mkdirSync(dataDir(), { recursive: true });
}

export function getDb() {
  if (db) return db;
  ensureDir();
  db = new DatabaseSync(path.join(dataDir(), "tesla-home.db"));
  db.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS tokens (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      client_id TEXT,
      client_secret TEXT,
      refresh_token TEXT,
      access_token TEXT,
      region TEXT,
      vin TEXT
    );
    CREATE TABLE IF NOT EXISTS vehicle (
      vin TEXT PRIMARY KEY,
      payload TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS trips (
      id TEXT PRIMARY KEY,
      started_at TEXT NOT NULL,
      payload TEXT NOT NULL
    );
  `);
  seedIfEmpty();
  return db;
}

function getSetting(key: string) {
  const row = getDb().prepare("SELECT value FROM settings WHERE key = ?").get(key) as
    | { value: string }
    | undefined;
  return row?.value ?? null;
}

function setSetting(key: string, value: string) {
  getDb()
    .prepare(
      "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    )
    .run(key, value);
}

function seedIfEmpty() {
  const count = getDb().prepare("SELECT COUNT(*) AS n FROM trips").get() as { n: number };
  if (count.n > 0) return;
  const vehicle = demoVehicle();
  getDb()
    .prepare("INSERT OR REPLACE INTO vehicle (vin, payload) VALUES (?, ?)")
    .run(vehicle.vin, JSON.stringify(vehicle));
  const insert = getDb().prepare(
    "INSERT OR REPLACE INTO trips (id, started_at, payload) VALUES (?, ?, ?)",
  );
  for (const trip of demoTrips()) {
    insert.run(trip.id, trip.startedAt, JSON.stringify(trip));
  }
  setSetting("mode", process.env.DEMO_MODE === "false" ? "live" : "demo");
}

export function readTokens(): TokenRow {
  const row = getDb().prepare("SELECT * FROM tokens WHERE id = 1").get() as TokenRow | undefined;
  return {
    client_id: row?.client_id || process.env.TESLA_CLIENT_ID || null,
    client_secret: row?.client_secret || process.env.TESLA_CLIENT_SECRET || null,
    refresh_token: row?.refresh_token || process.env.TESLA_REFRESH_TOKEN || null,
    access_token: row?.access_token || process.env.TESLA_ACCESS_TOKEN || null,
    region: row?.region || process.env.TESLA_REGION || "eu",
    vin: row?.vin || process.env.TESLA_VIN || null,
  };
}

export function saveTokens(input: Partial<TokenRow>) {
  const current = readTokens();
  const next = { ...current, ...input };
  getDb()
    .prepare(
      `INSERT INTO tokens (id, client_id, client_secret, refresh_token, access_token, region, vin)
       VALUES (1, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         client_id = excluded.client_id,
         client_secret = excluded.client_secret,
         refresh_token = excluded.refresh_token,
         access_token = excluded.access_token,
         region = excluded.region,
         vin = excluded.vin`,
    )
    .run(
      next.client_id,
      next.client_secret,
      next.refresh_token,
      next.access_token,
      next.region,
      next.vin,
    );
  if (next.refresh_token && next.client_id) {
    setSetting("mode", "live");
  }
}

export function getVehicle(): VehicleState {
  const row = getDb().prepare("SELECT payload FROM vehicle LIMIT 1").get() as
    | { payload: string }
    | undefined;
  return row ? (JSON.parse(row.payload) as VehicleState) : demoVehicle();
}

export function saveVehicle(vehicle: VehicleState) {
  getDb()
    .prepare("INSERT OR REPLACE INTO vehicle (vin, payload) VALUES (?, ?)")
    .run(vehicle.vin, JSON.stringify(vehicle));
}

export function listTrips(): Trip[] {
  const rows = getDb()
    .prepare("SELECT payload FROM trips ORDER BY started_at DESC")
    .all() as { payload: string }[];
  return rows.map((row) => JSON.parse(row.payload) as Trip);
}

export function getTrip(id: string): Trip | null {
  const row = getDb().prepare("SELECT payload FROM trips WHERE id = ?").get(id) as
    | { payload: string }
    | undefined;
  return row ? (JSON.parse(row.payload) as Trip) : null;
}

export function saveTrip(trip: Trip) {
  getDb()
    .prepare("INSERT OR REPLACE INTO trips (id, started_at, payload) VALUES (?, ?, ?)")
    .run(trip.id, trip.startedAt, JSON.stringify(trip));
}

export function getStats(): DashboardStats {
  const trips = listTrips();
  const distanceKm = trips.reduce((sum, trip) => sum + trip.distanceKm, 0);
  const energyKwh = trips.reduce((sum, trip) => sum + trip.energyKwh, 0);
  const durationMin = trips.reduce((sum, trip) => sum + trip.durationMin, 0);
  return {
    trips: trips.length,
    distanceKm: Number(distanceKm.toFixed(1)),
    energyKwh: Number(energyKwh.toFixed(1)),
    avgConsumption: distanceKm ? Number(((energyKwh / distanceKm) * 100).toFixed(1)) : 0,
    avgSpeed: durationMin ? Number(((distanceKm / durationMin) * 60).toFixed(1)) : 0,
    avgOutsideTemp: trips.length
      ? Number(
          (
            trips.reduce((sum, trip) => sum + (trip.minOutsideTemp + trip.maxOutsideTemp) / 2, 0) /
            trips.length
          ).toFixed(1),
        )
      : 0,
    avgInsideTemp: trips.length
      ? Number((trips.reduce((sum, trip) => sum + trip.avgInsideTemp, 0) / trips.length).toFixed(1))
      : 0,
    elevationGain: trips.reduce((sum, trip) => sum + trip.elevationGain, 0),
  };
}

export function getConnectionStatus(): ConnectionStatus {
  const tokens = readTokens();
  const vehicle = getVehicle();
  const live = Boolean(tokens.client_id && tokens.refresh_token);
  return {
    mode: live && getSetting("mode") !== "demo" ? "live" : "demo",
    connected: live,
    region: tokens.region || "eu",
    hasClientId: Boolean(tokens.client_id),
    hasRefreshToken: Boolean(tokens.refresh_token),
    lastSyncAt: getSetting("last_sync_at"),
    lastError: getSetting("last_error"),
    vehicleName: vehicle.name,
  };
}

export function markSync(error?: string) {
  setSetting("last_sync_at", new Date().toISOString());
  setSetting("last_error", error || "");
}

export function setMode(mode: "demo" | "live") {
  setSetting("mode", mode);
}
