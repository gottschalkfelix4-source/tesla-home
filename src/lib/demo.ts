import type { Trip, TripPoint, VehicleState } from "./types";

type Waypoint = { lat: number; lon: number; elevation: number; place?: string };

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function haversine(a: Waypoint, b: Waypoint) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLon = ((b.lon - a.lon) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function buildPoints(
  waypoints: Waypoint[],
  start: Date,
  startBattery: number,
  consumption: number,
  outsideBase: number,
): { points: TripPoint[]; distanceKm: number; durationMin: number; energyKwh: number } {
  const points: TripPoint[] = [];
  let distanceKm = 0;
  let t = start.getTime();
  let battery = startBattery;

  for (let i = 0; i < waypoints.length - 1; i += 1) {
    const from = waypoints[i];
    const to = waypoints[i + 1];
    const segment = haversine(from, to);
    const steps = Math.max(8, Math.round(segment * 6));
    for (let s = 0; s < steps; s += 1) {
      const u = s / steps;
      const wobble = Math.sin((i + u) * 4.2) * 0.0018;
      const lat = lerp(from.lat, to.lat, u) + wobble;
      const lon = lerp(from.lon, to.lon, u) - wobble * 0.6;
      const elevation = lerp(from.elevation, to.elevation, u) + Math.sin(u * 9) * 4;
      const speed = 38 + Math.sin((i + u) * 3) * 22 + (i === 0 ? -8 : 0);
      const stepKm = segment / steps;
      distanceKm += stepKm;
      battery -= (stepKm * consumption) / 75;
      const outsideTemp = outsideBase + Math.sin(u * 5 + i) * 1.4;
      points.push({
        t,
        lat,
        lon,
        elevation,
        speed: Math.max(8, speed),
        battery: Math.max(8, battery),
        insideTemp: 21.2 + Math.sin(u * 2) * 0.4,
        outsideTemp,
        power: 12 + speed * 0.18,
      });
      t += 18000;
    }
  }

  const last = waypoints[waypoints.length - 1];
  points.push({
    t,
    lat: last.lat,
    lon: last.lon,
    elevation: last.elevation,
    speed: 0,
    battery: Math.max(8, battery),
    insideTemp: 21.4,
    outsideTemp: outsideBase,
    power: 0,
  });

  const durationMin = Math.round((t - start.getTime()) / 60000);
  const energyKwh = Number(((startBattery - battery) * 0.75).toFixed(2));
  return { points, distanceKm: Number(distanceKm.toFixed(1)), durationMin, energyKwh };
}

function summarize(
  id: string,
  title: string,
  startPlace: string,
  endPlace: string,
  start: Date,
  startBattery: number,
  consumption: number,
  outsideBase: number,
  waypoints: Waypoint[],
): Trip {
  const built = buildPoints(waypoints, start, startBattery, consumption, outsideBase);
  const elevations = built.points.map((p) => p.elevation);
  let gain = 0;
  let loss = 0;
  for (let i = 1; i < elevations.length; i += 1) {
    const delta = elevations[i] - elevations[i - 1];
    if (delta > 0) gain += delta;
    else loss += Math.abs(delta);
  }
  const outside = built.points.map((p) => p.outsideTemp);
  const inside = built.points.map((p) => p.insideTemp);
  const end = new Date(built.points[built.points.length - 1].t);
  return {
    id,
    title,
    startedAt: start.toISOString(),
    endedAt: end.toISOString(),
    distanceKm: built.distanceKm,
    durationMin: built.durationMin,
    energyKwh: built.energyKwh,
    avgSpeed: Number(((built.distanceKm / built.durationMin) * 60).toFixed(1)),
    avgConsumption: Number(((built.energyKwh / built.distanceKm) * 100).toFixed(1)),
    startBattery,
    endBattery: Number(built.points[built.points.length - 1].battery.toFixed(1)),
    minOutsideTemp: Number(Math.min(...outside).toFixed(1)),
    maxOutsideTemp: Number(Math.max(...outside).toFixed(1)),
    avgInsideTemp: Number((inside.reduce((a, b) => a + b, 0) / inside.length).toFixed(1)),
    elevationGain: Math.round(gain),
    elevationLoss: Math.round(loss),
    startPlace,
    endPlace,
    points: built.points,
  };
}

export function demoVehicle(): VehicleState {
  return {
    vin: "DEMO0TESLAHOME0001",
    name: "Heimweg",
    model: "Model Y Long Range",
    state: "online",
    battery: 72,
    rangeKm: 348,
    odometerKm: 28416,
    insideTemp: 20.5,
    outsideTemp: 3.8,
    lat: 52.5208,
    lon: 13.4095,
    heading: 128,
    elevation: 37,
    charging: false,
    locked: true,
    updatedAt: new Date().toISOString(),
  };
}

export function demoTrips(): Trip[] {
  const now = new Date();
  const day = (offset: number, hour: number, minute = 0) => {
    const d = new Date(now);
    d.setDate(d.getDate() - offset);
    d.setHours(hour, minute, 0, 0);
    return d;
  };

  return [
    summarize(
      "trip-commute-1",
      "Pendeln nach Adlershof",
      "Prenzlauer Berg",
      "Adlershof",
      day(0, 8, 12),
      78,
      16.4,
      2.6,
      [
        { lat: 52.5402, lon: 13.424, elevation: 48 },
        { lat: 52.521, lon: 13.413, elevation: 37 },
        { lat: 52.498, lon: 13.446, elevation: 36 },
        { lat: 52.457, lon: 13.527, elevation: 34 },
        { lat: 52.435, lon: 13.541, elevation: 35 },
      ],
    ),
    summarize(
      "trip-potsdam",
      "Nachmittag in Potsdam",
      "Berlin Mitte",
      "Potsdam Innenstadt",
      day(1, 14, 5),
      81,
      15.8,
      4.1,
      [
        { lat: 52.5208, lon: 13.4095, elevation: 37 },
        { lat: 52.501, lon: 13.332, elevation: 42 },
        { lat: 52.454, lon: 13.247, elevation: 45 },
        { lat: 52.412, lon: 13.128, elevation: 39 },
        { lat: 52.396, lon: 13.064, elevation: 36 },
      ],
    ),
    summarize(
      "trip-dresden",
      "Wochenendfahrt nach Dresden",
      "Berlin",
      "Dresden Neustadt",
      day(3, 9, 20),
      92,
      17.9,
      1.4,
      [
        { lat: 52.52, lon: 13.405, elevation: 37 },
        { lat: 52.28, lon: 13.51, elevation: 52 },
        { lat: 51.95, lon: 13.68, elevation: 98 },
        { lat: 51.62, lon: 13.74, elevation: 124 },
        { lat: 51.34, lon: 13.76, elevation: 118 },
        { lat: 51.07, lon: 13.74, elevation: 113 },
      ],
    ),
    summarize(
      "trip-return",
      "Rückfahrt aus Dresden",
      "Dresden Neustadt",
      "Berlin Prenzlauer Berg",
      day(2, 17, 40),
      64,
      18.6,
      0.8,
      [
        { lat: 51.07, lon: 13.74, elevation: 113 },
        { lat: 51.34, lon: 13.76, elevation: 118 },
        { lat: 51.62, lon: 13.74, elevation: 124 },
        { lat: 51.95, lon: 13.68, elevation: 98 },
        { lat: 52.28, lon: 13.51, elevation: 52 },
        { lat: 52.54, lon: 13.424, elevation: 48 },
      ],
    ),
    summarize(
      "trip-shop",
      "Abendrunde zum Einkaufen",
      "Prenzlauer Berg",
      "Prenzlauer Berg",
      day(4, 18, 50),
      69,
      19.4,
      5.2,
      [
        { lat: 52.5402, lon: 13.424, elevation: 48 },
        { lat: 52.536, lon: 13.412, elevation: 46 },
        { lat: 52.531, lon: 13.401, elevation: 44 },
        { lat: 52.538, lon: 13.418, elevation: 47 },
        { lat: 52.5402, lon: 13.424, elevation: 48 },
      ],
    ),
  ];
}
