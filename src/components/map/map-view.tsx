"use client";

import dynamic from "next/dynamic";
import { MapPin } from "lucide-react";
import type { LeafletMapProps } from "./leaflet-map";

const LeafletMap = dynamic(() => import("./leaflet-map"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-muted text-muted-foreground">
      <MapPin className="mr-2 size-4 animate-pulse" /> Loading map…
    </div>
  ),
});

/** SSR-safe Leaflet map. Use this from any (server or client) page. */
export function MapView(props: LeafletMapProps) {
  return <LeafletMap {...props} />;
}
