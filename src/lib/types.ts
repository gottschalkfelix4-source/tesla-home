export type TripPoint = {
  t: number;
  lat: number;
  lon: number;
  elevation: number;
  speed: number;
  battery: number;
  insideTemp: number;
  outsideTemp: number;
  power: number;
};

export type Trip = {
  id: string;
  title: string;
  startedAt: string;
  endedAt: string;
  distanceKm: number;
  durationMin: number;
  energyKwh: number;
  avgSpeed: number;
  avgConsumption: number;
  startBattery: number;
  endBattery: number;
  minOutsideTemp: number;
  maxOutsideTemp: number;
  avgInsideTemp: number;
  elevationGain: number;
  elevationLoss: number;
  startPlace: string;
  endPlace: string;
  points: TripPoint[];
};

export type VehicleState = {
  vin: string;
  name: string;
  model: string;
  state: "online" | "asleep" | "driving" | "charging" | "offline";
  battery: number;
  rangeKm: number;
  odometerKm: number;
  insideTemp: number;
  outsideTemp: number;
  lat: number;
  lon: number;
  heading: number;
  elevation: number;
  charging: boolean;
  locked: boolean;
  updatedAt: string;
};

export type DashboardStats = {
  trips: number;
  distanceKm: number;
  energyKwh: number;
  avgConsumption: number;
  avgSpeed: number;
  avgOutsideTemp: number;
  avgInsideTemp: number;
  elevationGain: number;
};

export type ConnectionStatus = {
  mode: "demo" | "live";
  connected: boolean;
  region: string;
  hasClientId: boolean;
  hasRefreshToken: boolean;
  lastSyncAt: string | null;
  lastError: string | null;
  vehicleName: string | null;
};
