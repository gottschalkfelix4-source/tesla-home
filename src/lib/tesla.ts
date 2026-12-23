import { TESLA_AUTH_URL, fleetBaseUrl } from "./config";
import { getVehicle, markSync, readTokens, saveTokens, saveVehicle } from "./db";
import type { VehicleState } from "./types";

type TokenResponse = {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
};

let refreshLock: Promise<string> | null = null;

async function refreshAccessToken() {
  if (refreshLock) return refreshLock;
  refreshLock = (async () => {
    const tokens = readTokens();
    if (!tokens.client_id || !tokens.refresh_token) {
      throw new Error("Tesla Client-ID oder Refresh-Token fehlt.");
    }
    const body = new URLSearchParams({
      grant_type: "refresh_token",
      client_id: tokens.client_id,
      refresh_token: tokens.refresh_token,
    });
    if (tokens.client_secret) body.set("client_secret", tokens.client_secret);

    const response = await fetch(TESLA_AUTH_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });
    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Token-Aktualisierung fehlgeschlagen (${response.status}): ${text}`);
    }
    const json = (await response.json()) as TokenResponse;
    saveTokens({
      access_token: json.access_token,
      refresh_token: json.refresh_token || tokens.refresh_token,
    });
    return json.access_token;
  })();

  try {
    return await refreshLock;
  } finally {
    refreshLock = null;
  }
}

async function teslaGet<T>(pathname: string): Promise<T> {
  const tokens = readTokens();
  let access = tokens.access_token;
  if (!access) access = await refreshAccessToken();

  const url = `${fleetBaseUrl(tokens.region || "eu")}${pathname}`;
  let response = await fetch(url, {
    headers: { Authorization: `Bearer ${access}` },
    cache: "no-store",
  });
  if (response.status === 401) {
    access = await refreshAccessToken();
    response = await fetch(url, {
      headers: { Authorization: `Bearer ${access}` },
      cache: "no-store",
    });
  }
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Tesla API ${pathname} fehlgeschlagen (${response.status}): ${text}`);
  }
  return (await response.json()) as T;
}

function milesToKm(value: number | undefined) {
  return value == null ? 0 : Number((value * 1.60934).toFixed(1));
}

export async function syncVehicle(): Promise<VehicleState> {
  const tokens = readTokens();
  if (!tokens.client_id || !tokens.refresh_token) {
    return getVehicle();
  }

  try {
    const list = await teslaGet<{ response: Array<{ vin: string; display_name?: string }> }>(
      "/api/1/vehicles",
    );
    const vin = tokens.vin || list.response[0]?.vin;
    if (!vin) throw new Error("Kein Fahrzeug im Tesla-Konto gefunden.");
    saveTokens({ vin });

    const data = await teslaGet<{
      response: {
        vin: string;
        display_name?: string;
        state?: string;
        charge_state?: {
          battery_level?: number;
          battery_range?: number;
          charging_state?: string;
        };
        climate_state?: { inside_temp?: number; outside_temp?: number };
        drive_state?: {
          latitude?: number;
          longitude?: number;
          heading?: number;
          shift_state?: string | null;
        };
        vehicle_state?: { odometer?: number; locked?: boolean; car_version?: string };
        vehicle_config?: { car_type?: string };
      };
    }>(`/api/1/vehicles/${vin}/vehicle_data?endpoints=charge_state%3Bclimate_state%3Bdrive_state%3Blocation_data%3Bvehicle_state%3Bvehicle_config`);

    const payload = data.response;
    const driving = Boolean(payload.drive_state?.shift_state && payload.drive_state.shift_state !== "P");
    const charging = payload.charge_state?.charging_state === "Charging";
    const vehicle: VehicleState = {
      vin,
      name: payload.display_name || list.response[0]?.display_name || "Tesla",
      model: payload.vehicle_config?.car_type || "Tesla",
      state: driving ? "driving" : charging ? "charging" : payload.state === "asleep" ? "asleep" : "online",
      battery: payload.charge_state?.battery_level ?? 0,
      rangeKm: milesToKm(payload.charge_state?.battery_range),
      odometerKm: milesToKm(payload.vehicle_state?.odometer),
      insideTemp: payload.climate_state?.inside_temp ?? 0,
      outsideTemp: payload.climate_state?.outside_temp ?? 0,
      lat: payload.drive_state?.latitude ?? getVehicle().lat,
      lon: payload.drive_state?.longitude ?? getVehicle().lon,
      heading: payload.drive_state?.heading ?? 0,
      elevation: getVehicle().elevation,
      charging,
      locked: Boolean(payload.vehicle_state?.locked),
      updatedAt: new Date().toISOString(),
    };
    saveVehicle(vehicle);
    markSync();
    return vehicle;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unbekannter Tesla-Fehler";
    markSync(message);
    throw error;
  }
}
