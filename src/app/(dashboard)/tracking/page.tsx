import Link from "next/link";
import { Truck, Navigation, Gauge, Radio } from "lucide-react";
import { getDriverLocations } from "@/lib/data";
import { fmtEta, fromNow } from "@/lib/format";
import { distanceKm } from "@/lib/utils";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";
import { MapView } from "@/components/map/map-view";
import { AutoRefresh } from "@/components/auto-refresh";

export default function TrackingPage() {
  const locations = getDriverLocations();

  const markers = locations.map((l) => ({
    id: l.driver_id,
    lat: l.location.lat,
    lng: l.location.lng,
    color: "#1d4ed8",
    label: "🚚",
    popup: (
      <div className="text-xs">
        <b>{l.driver.full_name}</b>
        <br />
        {l.order ? `→ ${l.order.recipient_name}` : "No active order"}
      </div>
    ),
  }));

  return (
    <div className="space-y-6">
      <AutoRefresh seconds={15} />
      <PageHeader title="Live Tracking" description="Real-time location of trucks and riders currently out for delivery.">
        <Badge tone="success" dot>
          <Radio className="size-3" /> Live · {locations.length} active
        </Badge>
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="overflow-hidden lg:col-span-2">
          <div className="h-[560px]">
            {markers.length > 0 ? (
              <MapView markers={markers} />
            ) : (
              <div className="flex h-full items-center justify-center text-muted-foreground">No active trips right now.</div>
            )}
          </div>
        </Card>

        <div className="min-w-0 space-y-3">
          {locations.length === 0 ? (
            <EmptyState icon={Truck} title="No drivers on trip" description="Drivers appear here once they have an active delivery." />
          ) : (
            locations.map((l) => {
              const eta = l.order?.dropoff ? (distanceKm(l.location, l.order.dropoff) / 22) * 60 : null;
              return (
                <Card key={l.driver_id}>
                  <CardContent className="space-y-2 p-4">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold">{l.driver.full_name}</p>
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <Gauge className="size-3" /> {l.speed_kph ?? 0} kph
                      </span>
                    </div>
                    {l.order ? (
                      <Link href={`/orders/${l.order.id}`} className="block rounded-md bg-muted/50 p-2 text-sm transition-colors hover:bg-muted">
                        <span className="font-mono text-xs text-primary">{l.order.tracking_code}</span>
                        <p className="truncate text-xs text-muted-foreground">→ {l.order.recipient_name}, {l.order.recipient_address}</p>
                      </Link>
                    ) : (
                      <p className="text-xs text-muted-foreground">No active order.</p>
                    )}
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1"><Navigation className="size-3" /> {eta !== null ? `ETA ${fmtEta(eta)}` : "—"}</span>
                      <span>updated {fromNow(l.recorded_at)}</span>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
