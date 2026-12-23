"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TripPoint } from "@/lib/types";

function formatTime(value: number) {
  return new Date(value).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
}

export function ElevationChart({ points }: { points: TripPoint[] }) {
  return (
    <div className="h-56">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={points}>
          <defs>
            <linearGradient id="elev" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6d5efc" stopOpacity={0.45} />
              <stop offset="100%" stopColor="#6d5efc" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#efeaf8" vertical={false} />
          <XAxis dataKey="t" tickFormatter={formatTime} tick={{ fill: "#6f6788", fontSize: 12 }} />
          <YAxis tick={{ fill: "#6f6788", fontSize: 12 }} unit=" m" width={48} />
          <Tooltip labelFormatter={(value) => formatTime(Number(value))} />
          <Area type="monotone" dataKey="elevation" stroke="#6d5efc" fill="url(#elev)" name="Höhe" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function BatteryChart({ points }: { points: TripPoint[] }) {
  return (
    <div className="h-56">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={points}>
          <CartesianGrid stroke="#efeaf8" vertical={false} />
          <XAxis dataKey="t" tickFormatter={formatTime} tick={{ fill: "#6f6788", fontSize: 12 }} />
          <YAxis tick={{ fill: "#6f6788", fontSize: 12 }} unit=" %" width={42} />
          <Tooltip labelFormatter={(value) => formatTime(Number(value))} />
          <Line type="monotone" dataKey="battery" stroke="#2ec4a2" strokeWidth={3} dot={false} name="Akku" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function TempChart({ points }: { points: TripPoint[] }) {
  return (
    <div className="h-56">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={points}>
          <CartesianGrid stroke="#efeaf8" vertical={false} />
          <XAxis dataKey="t" tickFormatter={formatTime} tick={{ fill: "#6f6788", fontSize: 12 }} />
          <YAxis tick={{ fill: "#6f6788", fontSize: 12 }} unit=" °C" width={48} />
          <Tooltip labelFormatter={(value) => formatTime(Number(value))} />
          <Line type="monotone" dataKey="insideTemp" stroke="#6d5efc" strokeWidth={3} dot={false} name="Innen" />
          <Line type="monotone" dataKey="outsideTemp" stroke="#f0a35e" strokeWidth={3} dot={false} name="Außen" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function StatsBars({
  data,
}: {
  data: Array<{ title: string; consumption: number; distanceKm: number }>;
}) {
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <CartesianGrid stroke="#efeaf8" vertical={false} />
          <XAxis dataKey="title" hide />
          <YAxis tick={{ fill: "#6f6788", fontSize: 12 }} />
          <Tooltip />
          <Area type="monotone" dataKey="consumption" stroke="#6d5efc" fill="#6d5efc33" name="kWh/100km" />
          <Area type="monotone" dataKey="distanceKm" stroke="#2ec4a2" fill="#2ec4a233" name="km" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
