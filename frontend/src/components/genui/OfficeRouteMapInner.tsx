"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface StopItem {
  step_number: number;
  name: string;
  lat: number;
  lng: number;
  note: string;
}

export default function OfficeRouteMapInner({ stops }: { stops: StopItem[] }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    const node = containerRef.current;
    if (!node || stops.length === 0) return;

    let map: L.Map | null = null;
    let cancelled = false;
    const frame = requestAnimationFrame(() => {
      if (cancelled || !node.isConnected) return;

      map = L.map(node, {
        scrollWheelZoom: false,
        zoomAnimation: false,
        fadeAnimation: false,
        markerZoomAnimation: false,
      }).setView([stops[0].lat, stops[0].lng], 14);

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        updateWhenIdle: true,
        keepBuffer: 1,
        maxZoom: 16,
      }).addTo(map);

      const coords: [number, number][] = [];
      stops.forEach((s) => {
        coords.push([s.lat, s.lng]);
        const icon = L.divIcon({
          className: "ralahami-map-pin",
          html: `<div style="background:#0e4a3c;color:#fff;width:26px;height:26px;border-radius:9999px;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:12px;border:2px solid #FBF7F0;box-shadow:0 2px 6px rgba(0,0,0,0.3);">${s.step_number}</div>`,
          iconSize: [26, 26],
          iconAnchor: [13, 13],
        });
        L.marker([s.lat, s.lng], { icon })
          .addTo(map as L.Map)
          .bindPopup(`<strong>Step ${s.step_number}: ${s.name}</strong><br/>${s.note}`);
      });

      if (coords.length > 1) {
        L.polyline(coords, { color: "#b4530a", weight: 3, dashArray: "6 6" }).addTo(map);
        map.fitBounds(L.latLngBounds(coords), { padding: [36, 36] });
      }

      mapRef.current = map;
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      if (map) {
        map.off();
        map.remove();
      }
      mapRef.current = null;
    };
  }, [stops]);

  return (
    <div
      ref={containerRef}
      className="z-0 h-[min(45vh,16rem)] min-h-[12rem] w-full overflow-hidden rounded-xl border border-[#E5DEC9] sm:h-56"
    />
  );
}

