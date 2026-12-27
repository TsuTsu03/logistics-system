import type {
  OrderStatus,
  ServiceType,
  PaymentMethod,
  DriverStatus,
  VehicleType,
  VehicleStatus,
  InvoiceStatus,
  RemittanceStatus,
} from "./types";

export type Tone =
  | "default"
  | "muted"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "accent";

interface Meta {
  label: string;
  tone: Tone;
}

export const ORG_NAME = "CourierFlow";
export const ORG_TAGLINE = "Logistics OS for growing businesses";

export const ORDER_STATUS: Record<OrderStatus, Meta> = {
  pending: { label: "Pending", tone: "muted" },
  assigned: { label: "Assigned", tone: "info" },
  picked_up: { label: "Picked Up", tone: "info" },
  in_transit: { label: "In Transit", tone: "accent" },
  delivered: { label: "Delivered", tone: "success" },
  failed: { label: "Failed", tone: "danger" },
  cancelled: { label: "Cancelled", tone: "muted" },
};

/** Order in which statuses flow, for timelines + progress bars. */
export const ORDER_FLOW: OrderStatus[] = [
  "pending",
  "assigned",
  "picked_up",
  "in_transit",
  "delivered",
];

export const SERVICE_TYPE: Record<ServiceType, Meta> = {
  same_day: { label: "Same-day", tone: "accent" },
  next_day: { label: "Next-day", tone: "info" },
  standard: { label: "Standard", tone: "muted" },
};

export const PAYMENT_METHOD: Record<PaymentMethod, Meta> = {
  cod: { label: "COD", tone: "warning" },
  gcash: { label: "GCash", tone: "info" },
  maya: { label: "Maya", tone: "success" },
  bank: { label: "Bank Transfer", tone: "default" },
  prepaid: { label: "Prepaid", tone: "muted" },
};

export const DRIVER_STATUS: Record<DriverStatus, Meta> = {
  available: { label: "Available", tone: "success" },
  on_trip: { label: "On Trip", tone: "accent" },
  off_duty: { label: "Off Duty", tone: "muted" },
};

export const VEHICLE_TYPE: Record<VehicleType, { label: string; capacity: number }> = {
  motorcycle: { label: "Motorcycle", capacity: 20 },
  sedan: { label: "Sedan", capacity: 200 },
  l300: { label: "L300 / FB", capacity: 1000 },
  van: { label: "Van", capacity: 1500 },
  closed_van: { label: "Closed Van", capacity: 3000 },
  truck: { label: "Truck", capacity: 8000 },
};

export const VEHICLE_STATUS: Record<VehicleStatus, Meta> = {
  active: { label: "Active", tone: "success" },
  maintenance: { label: "In Maintenance", tone: "warning" },
  inactive: { label: "Inactive", tone: "muted" },
};

export const INVOICE_STATUS: Record<InvoiceStatus, Meta> = {
  draft: { label: "Draft", tone: "muted" },
  sent: { label: "Sent", tone: "info" },
  paid: { label: "Paid", tone: "success" },
  overdue: { label: "Overdue", tone: "danger" },
};

export const REMITTANCE_STATUS: Record<RemittanceStatus, Meta> = {
  pending: { label: "Pending", tone: "warning" },
  partial: { label: "Partial", tone: "info" },
  remitted: { label: "Remitted", tone: "success" },
};

/** Metro Manila center — default map view. */
export const MANILA_CENTER = { lat: 14.5995, lng: 120.9842 };
