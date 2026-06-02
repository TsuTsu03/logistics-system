import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft, MapPin, Package, Phone, User, Truck, Wallet, FileSignature, ExternalLink, Navigation,
} from "lucide-react";
import { getOrder, getDrivers, getVehicles, getDriverLocations } from "@/lib/data";
import { peso, fmtDateTime, fmtPhone, fmtEta } from "@/lib/format";
import { distanceKm } from "@/lib/utils";
import { VEHICLE_TYPE } from "@/lib/constants";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { OrderStatusBadge, PaymentBadge, ServiceBadge } from "@/components/ui/status-badge";
import { MapView } from "@/components/map/map-view";
import { Timeline } from "@/components/orders/timeline";
import { OrderActions } from "@/components/orders/order-actions";

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = getOrder(id);
  if (!order) notFound();

  const drivers = getDrivers().map((d) => ({ id: d.id, full_name: d.full_name, status: d.status }));
  const vehicles = getVehicles().map((v) => ({ id: v.id, plate_no: v.plate_no, type: v.type, capacity_kg: v.capacity_kg, status: v.status }));
  const driverLoc = getDriverLocations().find((l) => l.driver_id === order.driver_id)?.location ?? null;

  const markers = [
    order.pickup && { id: "pickup", lat: order.pickup.lat, lng: order.pickup.lng, color: "#15a34a", label: "P", popup: <span>Pickup: {order.sender_address}</span> },
    order.dropoff && { id: "dropoff", lat: order.dropoff.lat, lng: order.dropoff.lng, color: "#e11d48", label: "D", popup: <span>Drop-off: {order.recipient_address}</span> },
    driverLoc && { id: "driver", lat: driverLoc.lat, lng: driverLoc.lng, color: "#2563eb", label: "🚚", popup: <span>{order.driver?.full_name}</span> },
  ].filter(Boolean) as { id: string; lat: number; lng: number; color: string; label: string }[];

  const routeKm = order.pickup && order.dropoff ? distanceKm(order.pickup, order.dropoff) : null;
  const etaMin = driverLoc && order.dropoff ? (distanceKm(driverLoc, order.dropoff) / 22) * 60 : null;

  return (
    <div className="space-y-6">
      <Link href="/orders" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Back to orders
      </Link>

      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-mono text-2xl font-bold tracking-tight">{order.tracking_code}</h1>
          <OrderStatusBadge status={order.status} />
          <ServiceBadge type={order.service_type} />
        </div>
        <div className="flex flex-wrap gap-2">
          <CopyButton text={order.tracking_code} label="Copy code" />
          <Link href={`/track/${order.tracking_code}`} target="_blank">
            <Button variant="outline" size="sm"><ExternalLink /> Public tracking</Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main column */}
        <div className="space-y-6 lg:col-span-2">
          <Card className="overflow-hidden">
            <div className="h-72">
              <MapView markers={markers} line={order.pickup && order.dropoff ? [order.pickup, order.dropoff] : undefined} />
            </div>
            <CardContent className="flex flex-wrap items-center gap-x-6 gap-y-2 py-4 text-sm">
              <span className="inline-flex items-center gap-1.5"><Navigation className="size-4 text-primary" /> Distance: <b>{routeKm ? `${routeKm.toFixed(1)} km` : "—"}</b></span>
              {etaMin !== null && <span className="inline-flex items-center gap-1.5"><Truck className="size-4 text-accent" /> ETA: <b>{fmtEta(etaMin)}</b></span>}
            </CardContent>
          </Card>

          {/* Addresses */}
          <div className="grid gap-4 sm:grid-cols-2">
            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2 text-base"><MapPin className="size-4 text-success" /> Pickup (Sender)</CardTitle></CardHeader>
              <CardContent className="space-y-1 text-sm">
                <p className="font-medium">{order.sender_name}</p>
                <p className="text-muted-foreground">{order.sender_address}</p>
                {order.sender_phone && <p className="inline-flex items-center gap-1.5 text-muted-foreground"><Phone className="size-3" /> {fmtPhone(order.sender_phone)}</p>}
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2 text-base"><MapPin className="size-4 text-danger" /> Drop-off (Recipient)</CardTitle></CardHeader>
              <CardContent className="space-y-1 text-sm">
                <p className="font-medium">{order.recipient_name}</p>
                <p className="text-muted-foreground">{order.recipient_address}</p>
                {order.recipient_phone && <p className="inline-flex items-center gap-1.5 text-muted-foreground"><Phone className="size-3" /> {fmtPhone(order.recipient_phone)}</p>}
              </CardContent>
            </Card>
          </div>

          {/* Timeline */}
          <Card>
            <CardHeader><CardTitle>Tracking timeline</CardTitle></CardHeader>
            <CardContent><Timeline events={order.events} /></CardContent>
          </Card>
        </div>

        {/* Side column */}
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Actions</CardTitle><CardDescription>Update the shipment status</CardDescription></CardHeader>
            <CardContent>
              <OrderActions
                orderId={order.id}
                status={order.status}
                paymentMethod={order.payment_method}
                codAmount={order.cod_amount}
                recipientName={order.recipient_name}
                drivers={drivers}
                vehicles={vehicles}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Wallet className="size-4" /> Payment</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              <Row label="Method"><PaymentBadge method={order.payment_method} /></Row>
              <Row label="Shipping fee"><b>{peso(order.shipping_fee)}</b></Row>
              {order.cod_amount > 0 && (
                <Row label="COD amount">
                  <span className={order.cod_collected ? "font-semibold text-success" : "font-semibold"}>
                    {peso(order.cod_amount)} {order.cod_collected && "✓"}
                  </span>
                </Row>
              )}
              {order.declared_value && <Row label="Declared value">{peso(order.declared_value)}</Row>}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Truck className="size-4" /> Driver & Vehicle</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              {order.driver ? (
                <>
                  <Row label="Driver"><span className="inline-flex items-center gap-1.5"><User className="size-3" /> {order.driver.full_name}</span></Row>
                  {order.driver.phone && <Row label="Contact">{fmtPhone(order.driver.phone)}</Row>}
                </>
              ) : <p className="text-muted-foreground">No driver assigned yet.</p>}
              {order.vehicle && (
                <Row label="Vehicle">{order.vehicle.plate_no} · {VEHICLE_TYPE[order.vehicle.type].label}</Row>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Package className="size-4" /> Package</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              <Row label="Contents">{order.package_desc ?? "—"}</Row>
              <Row label="Weight">{order.weight_kg ? `${order.weight_kg} kg` : "—"}</Row>
              {order.notes && <Row label="Notes">{order.notes}</Row>}
            </CardContent>
          </Card>

          {order.pod && (
            <Card className="border-success/30">
              <CardHeader><CardTitle className="flex items-center gap-2 text-base"><FileSignature className="size-4 text-success" /> Proof of Delivery</CardTitle></CardHeader>
              <CardContent className="space-y-2 text-sm">
                <Row label="Received by">{order.pod.received_by}</Row>
                <Row label="Date">{fmtDateTime(order.pod.created_at)}</Row>
                {order.pod.signature_url && (
                  <div><p className="mb-1 text-xs text-muted-foreground">Signature</p><img src={order.pod.signature_url} alt="signature" className="rounded-lg border border-border bg-white" /></div>
                )}
                {order.pod.photo_url && (
                  <div><p className="mb-1 text-xs text-muted-foreground">Photo</p><img src={order.pod.photo_url} alt="proof" className="rounded-lg border border-border" /></div>
                )}
                {order.pod.notes && <Row label="Notes">{order.pod.notes}</Row>}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right">{children}</span>
    </div>
  );
}
