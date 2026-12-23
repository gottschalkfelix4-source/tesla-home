"use client";

import { useEffect, useRef } from "react";
import {
  LngLatBounds,
  Map,
  Marker,
  NavigationControl,
  Popup,
  setWorkerUrl,
} from "maplibre-gl";

setWorkerUrl("/maplibre-gl-worker.mjs");

type MarkerPoint = {
  lat: number;
  lon: number;
  label?: string;
};

export function MapView({
  center,
  route,
  markers = [],
  className = "h-full w-full",
}: {
  center: { lat: number; lon: number };
  route?: Array<[number, number]>;
  markers?: MarkerPoint[];
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const routeKey = route?.map((coord) => coord.join(",")).join("|") ?? "";
  const markerKey = markers.map((marker) => `${marker.lat},${marker.lon},${marker.label ?? ""}`).join("|");

  useEffect(() => {
    if (!ref.current) return;
    const map = new Map({
      container: ref.current,
      style: {
        version: 8,
        sources: {
          carto: {
            type: "raster",
            tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
            tileSize: 256,
            attribution: "&copy; OpenStreetMap",
          },
        },
        layers: [{ id: "carto", type: "raster", source: "carto" }],
      },
      center: [center.lon, center.lat],
      zoom: route && route.length > 1 ? 10 : 12,
    });

    map.addControl(new NavigationControl({ showCompass: false }), "top-right");

    map.on("load", () => {
      if (route && route.length > 1) {
        map.addSource("route", {
          type: "geojson",
          data: {
            type: "Feature",
            properties: {},
            geometry: { type: "LineString", coordinates: route },
          },
        });
        map.addLayer({
          id: "route-line",
          type: "line",
          source: "route",
          paint: {
            "line-color": "#6d5efc",
            "line-width": 5,
            "line-opacity": 0.9,
          },
        });
        const bounds = route.reduce(
          (acc, coord) => acc.extend(coord),
          new LngLatBounds(route[0], route[0]),
        );
        map.fitBounds(bounds, { padding: 48, duration: 0 });
      }

      const points = markers.length
        ? markers
        : [{ lat: center.lat, lon: center.lon, label: "Fahrzeug" }];
      for (const point of points) {
        const el = document.createElement("div");
        el.style.width = "22px";
        el.style.height = "22px";
        el.style.borderRadius = "999px";
        el.style.background = "#6d5efc";
        el.style.border = "4px solid white";
        el.style.boxShadow = "0 8px 18px rgba(77,63,224,.35)";
        new Marker({ element: el })
          .setLngLat([point.lon, point.lat])
          .setPopup(new Popup({ offset: 16 }).setText(point.label || "Punkt"))
          .addTo(map);
      }
    });

    return () => map.remove();
  }, [center.lat, center.lon, routeKey, markerKey, route, markers]);

  return <div ref={ref} className={className} />;
}
