"use client";

import * as React from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MANILA_CENTER } from "@/lib/constants";

export interface MapMarker {
  id: string;
  lat: number;
  lng: number;
  color?: string;
  label?: string;
  popup?: React.ReactNode;
}

export interface LeafletMapProps {
  markers?: MapMarker[];
  line?: { lat: number; lng: number }[];
  center?: { lat: number; lng: number };
  zoom?: number;
  fit?: boolean;
  className?: string;
}

function pinIcon(color = "#1d4ed8", label?: string) {
  const text = label ? `<span style="color:#fff;font-size:10px;font-weight:700">${label}</span>` : "";
  return L.divIcon({
    className: "",
    html: `<div style="
      width:26px;height:26px;border-radius:50% 50% 50% 0;
      background:${color};transform:rotate(-45deg);
      border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35);
      display:flex;align-items:center;justify-content:center;">
        <div style="transform:rotate(45deg);display:flex">${text}</div>
      </div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 26],
    popupAnchor: [0, -26],
  });
}

function FitBounds({ markers }: { markers: MapMarker[] }) {
  const map = useMap();
  React.useEffect(() => {
    if (markers.length === 0) return;
    if (markers.length === 1) {
      map.setView([markers[0].lat, markers[0].lng], 13);
      return;
    }
    const bounds = L.latLngBounds(markers.map((m) => [m.lat, m.lng] as [number, number]));
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
  }, [map, markers]);
  return null;
}

export default function LeafletMap({
  markers = [],
  line,
  center = MANILA_CENTER,
  zoom = 11,
  fit = true,
  className,
}: LeafletMapProps) {
  return (
    <div className={className} style={{ height: "100%", width: "100%" }}>
      <MapContainer
        center={[center.lat, center.lng]}
        zoom={zoom}
        scrollWheelZoom
        style={{ height: "100%", width: "100%", borderRadius: "inherit" }}
      >
        <TileLayer
          attribution='&copy; OpenStreetMap'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {line && line.length > 1 && (
          <Polyline positions={line.map((p) => [p.lat, p.lng])} pathOptions={{ color: "#1d4ed8", weight: 4, opacity: 0.7, dashArray: "8 8" }} />
        )}
        {markers.map((m) => (
          <Marker key={m.id} position={[m.lat, m.lng]} icon={pinIcon(m.color, m.label)}>
            {m.popup && <Popup>{m.popup}</Popup>}
          </Marker>
        ))}
        {fit && markers.length > 0 && <FitBounds markers={markers} />}
      </MapContainer>
    </div>
  );
}
