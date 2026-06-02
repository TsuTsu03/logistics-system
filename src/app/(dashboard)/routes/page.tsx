import Link from "next/link";
import { Route as RouteIcon, Truck, MapPin, Navigation, CheckCircle2 } from "lucide-react";
import { getRoutes } from "@/lib/data";
import { fmtDate, fmtTime } from "@/lib/format";
import { VEHICLE_TYPE } from "@/lib/constants";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { MapView } from "@/components/map/map-view";
import { OptimizeButton } from "@/components/routes/optimize-button";

export default function RoutesPage() {
  const routes = getRoutes();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Routes"
        description="Multi-stop planning and auto-optimization to save on fuel and time."
      />

      {routes.length === 0 ? (
        <EmptyState icon={RouteIcon} title="No active routes" description="Planned routes for your drivers appear here." />
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {routes.map((r) => {
            const markers = r.stops.map((s, i) => ({
              id: s.id,
              lat: s.location.lat,
              lng: s.location.lng,
              color: i === 0 ? "#16a34a" : i === r.stops.length - 1 ? "#dc2626" : "#1d4ed8",
              label: String(s.sequence),
            }));
            return (
              <Card key={r.id} className="overflow-hidden">
                <div className="h-56">
                  <MapView markers={markers} line={r.stops.map((s) => s.location)} />
                </div>
                <CardContent className="space-y-3 p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold">{r.name}</h3>
                      <p className="text-xs text-muted-foreground">{fmtDate(r.date)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {r.optimized && <Badge tone="success"><CheckCircle2 className="size-3" /> Optimized</Badge>}
                      <Badge tone={r.status === "active" ? "accent" : r.status === "completed" ? "success" : "muted"} dot>
                        {r.status}
                      </Badge>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5"><Truck className="size-4" /> {r.driver?.full_name ?? "—"}</span>
                    {r.vehicle && <span className="inline-flex items-center gap-1.5">{r.vehicle.plate_no} ({VEHICLE_TYPE[r.vehicle.type].label})</span>}
                    <span className="inline-flex items-center gap-1.5"><MapPin className="size-4" /> {r.total_stops} stops</span>
                    <span className="inline-flex items-center gap-1.5"><Navigation className="size-4" /> {r.total_distance_km} km</span>
                  </div>

                  {/* Ordered stops */}
                  <ol className="space-y-1.5">
                    {r.stops.map((s) => (
                      <li key={s.id} className="flex items-center gap-3 rounded-md border border-border px-3 py-1.5 text-sm">
                        <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">{s.sequence}</span>
                        <Link href={`/orders/${s.order_id}`} className="flex-1 truncate hover:underline">{s.address}</Link>
                        <span className="shrink-0 text-xs text-muted-foreground">ETA {fmtTime(s.eta)}</span>
                      </li>
                    ))}
                  </ol>

                  <div className="flex justify-end pt-1">
                    <OptimizeButton routeId={r.id} />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
