import { PackageX, MapPin, Truck, Clock, CheckCircle2, Phone } from "lucide-react";
import { getOrderByTracking, getDriverLocations } from "@/lib/data";
import { fmtEta, fmtDateTime, fmtPhone, peso } from "@/lib/format";
import { distanceKm } from "@/lib/utils";
import { ORDER_FLOW, ORDER_STATUS } from "@/lib/constants";
import { PublicHeader } from "@/components/public/public-header";
import { TrackSearch } from "@/components/public/track-search";
import { MapView } from "@/components/map/map-view";
import { Timeline } from "@/components/orders/timeline";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default async function TrackResultPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const order = getOrderByTracking(decodeURIComponent(code));

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/5 to-background">
      <PublicHeader />
      <main className="mx-auto max-w-2xl px-4 py-8">
        {!order ? (
          <NotFound code={code} />
        ) : (
          <Found order={order} />
        )}
      </main>
    </div>
  );
}

function NotFound({ code }: { code: string }) {
  return (
    <div className="text-center">
      <div className="mb-3 flex justify-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-danger/10 text-danger"><PackageX className="size-7" /></span>
      </div>
      <h1 className="text-xl font-bold">We couldn&rsquo;t find “{code}”</h1>
      <p className="mt-1 text-sm text-muted-foreground">Please double-check the tracking code — there may be a typo.</p>
      <div className="mx-auto mt-6 max-w-md"><TrackSearch defaultValue={code} /></div>
    </div>
  );
}

function Found({ order }: { order: NonNullable<ReturnType<typeof getOrderByTracking>> }) {
  const driverLoc = getDriverLocations().find((l) => l.driver_id === order.driver_id)?.location ?? null;
  const etaMin = driverLoc && order.dropoff ? (distanceKm(driverLoc, order.dropoff) / 22) * 60 : null;
  const failed = order.status === "failed";
  const cancelled = order.status === "cancelled";
  const currentIdx = ORDER_FLOW.indexOf(order.status);
  const meta = ORDER_STATUS[order.status];

  const markers = [
    order.dropoff && { id: "d", lat: order.dropoff.lat, lng: order.dropoff.lng, color: "#e11d48", label: "D" },
    driverLoc && { id: "drv", lat: driverLoc.lat, lng: driverLoc.lng, color: "#2563eb", label: "🚚" },
  ].filter(Boolean) as { id: string; lat: number; lng: number; color: string; label: string }[];

  return (
    <div className="space-y-5">
      {/* Status banner */}
      <Card className={cn("border-2", failed ? "border-danger/40" : order.status === "delivered" ? "border-success/40" : "border-primary/30")}>
        <CardContent className="p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-mono text-sm text-muted-foreground">{order.tracking_code}</p>
              <h1 className="mt-1 text-xl font-bold">
                {order.status === "delivered" ? "Delivered! 🎉" : failed ? "Delivery failed" : cancelled ? "Cancelled" : meta.label}
              </h1>
            </div>
            {order.status === "delivered" ? (
              <CheckCircle2 className="size-10 text-success" />
            ) : etaMin !== null ? (
              <div className="text-right">
                <p className="inline-flex items-center gap-1 text-xs text-muted-foreground"><Clock className="size-3" /> Est. arrival</p>
                <p className="text-lg font-bold text-primary">{fmtEta(etaMin)}</p>
              </div>
            ) : (
              <Truck className="size-9 text-primary" />
            )}
          </div>

          {/* Stepper */}
          {!failed && !cancelled && (
            <ol className="mt-5 flex items-center">
              {ORDER_FLOW.map((s, i) => {
                const done = i <= currentIdx;
                return (
                  <li key={s} className="flex flex-1 items-center last:flex-none">
                    <div className="flex flex-col items-center gap-1">
                      <span className={cn("flex size-7 items-center justify-center rounded-full text-xs font-bold", done ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
                        {i + 1}
                      </span>
                      <span className="hidden text-[10px] text-muted-foreground sm:block">{ORDER_STATUS[s].label}</span>
                    </div>
                    {i < ORDER_FLOW.length - 1 && (
                      <span className={cn("mx-1 h-0.5 flex-1 rounded", i < currentIdx ? "bg-primary" : "bg-muted")} />
                    )}
                  </li>
                );
              })}
            </ol>
          )}
        </CardContent>
      </Card>

      {/* COD reminder */}
      {order.payment_method === "cod" && order.cod_amount > 0 && !order.cod_collected && (
        <div className="rounded-lg border border-warning/30 bg-warning/10 px-4 py-3 text-sm font-medium text-warning">
          💵 Please prepare your payment: <b>{peso(order.cod_amount)}</b> (Cash on Delivery)
        </div>
      )}

      {/* Map */}
      {markers.length > 0 && (
        <Card className="overflow-hidden">
          <div className="h-64"><MapView markers={markers} /></div>
        </Card>
      )}

      {/* Delivery info */}
      <Card>
        <CardContent className="space-y-3 p-5 text-sm">
          <div className="flex items-start gap-2">
            <MapPin className="mt-0.5 size-4 shrink-0 text-danger" />
            <div>
              <p className="font-medium">{order.recipient_name}</p>
              <p className="text-muted-foreground">{order.recipient_address}</p>
            </div>
          </div>
          {order.driver && (
            <div className="flex items-center gap-2 border-t border-border pt-3">
              <Truck className="size-4 shrink-0 text-primary" />
              <span>Rider: <b>{order.driver.full_name}</b></span>
              {order.driver.phone && (
                <a href={`tel:${order.driver.phone}`} className="ml-auto inline-flex items-center gap-1 text-primary hover:underline">
                  <Phone className="size-3" /> {fmtPhone(order.driver.phone)}
                </a>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Timeline */}
      <Card>
        <CardContent className="p-5">
          <h2 className="mb-4 font-semibold">Shipment history</h2>
          <Timeline events={order.events} />
        </CardContent>
      </Card>

      <p className="text-center text-xs text-muted-foreground">
        Last updated: {fmtDateTime(order.events.at(-1)?.created_at ?? order.created_at)}
      </p>
    </div>
  );
}
