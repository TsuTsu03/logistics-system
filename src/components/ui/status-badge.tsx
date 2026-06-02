import { Badge } from "./badge";
import {
  ORDER_STATUS,
  DRIVER_STATUS,
  VEHICLE_STATUS,
  INVOICE_STATUS,
  REMITTANCE_STATUS,
  PAYMENT_METHOD,
  SERVICE_TYPE,
} from "@/lib/constants";
import type {
  OrderStatus,
  DriverStatus,
  VehicleStatus,
  InvoiceStatus,
  RemittanceStatus,
  PaymentMethod,
  ServiceType,
} from "@/lib/types";

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const m = ORDER_STATUS[status];
  return <Badge tone={m.tone} dot>{m.label}</Badge>;
}
export function DriverStatusBadge({ status }: { status: DriverStatus }) {
  const m = DRIVER_STATUS[status];
  return <Badge tone={m.tone} dot>{m.label}</Badge>;
}
export function VehicleStatusBadge({ status }: { status: VehicleStatus }) {
  const m = VEHICLE_STATUS[status];
  return <Badge tone={m.tone}>{m.label}</Badge>;
}
export function InvoiceStatusBadge({ status }: { status: InvoiceStatus }) {
  const m = INVOICE_STATUS[status];
  return <Badge tone={m.tone}>{m.label}</Badge>;
}
export function RemittanceStatusBadge({ status }: { status: RemittanceStatus }) {
  const m = REMITTANCE_STATUS[status];
  return <Badge tone={m.tone} dot>{m.label}</Badge>;
}
export function PaymentBadge({ method }: { method: PaymentMethod }) {
  const m = PAYMENT_METHOD[method];
  return <Badge tone={m.tone}>{m.label}</Badge>;
}
export function ServiceBadge({ type }: { type: ServiceType }) {
  const m = SERVICE_TYPE[type];
  return <Badge tone={m.tone}>{m.label}</Badge>;
}
