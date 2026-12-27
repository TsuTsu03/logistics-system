// ---------------------------------------------------------------------------
// CourierFlow domain model (mirrors the Supabase schema in /supabase/migrations)
// ---------------------------------------------------------------------------

export type Role = "owner" | "admin" | "dispatcher" | "driver" | "staff";

export type OrderStatus =
  | "pending"
  | "assigned"
  | "picked_up"
  | "in_transit"
  | "delivered"
  | "failed"
  | "cancelled";

export type ServiceType = "same_day" | "next_day" | "standard";

export type PaymentMethod = "cod" | "gcash" | "maya" | "bank" | "prepaid";

export type DriverStatus = "available" | "on_trip" | "off_duty";

export type VehicleType =
  | "motorcycle"
  | "sedan"
  | "l300"
  | "van"
  | "truck"
  | "closed_van";

export type VehicleStatus = "active" | "maintenance" | "inactive";

export type RouteStatus = "planned" | "active" | "completed";

export type InvoiceStatus = "draft" | "sent" | "paid" | "overdue";

export type RemittanceStatus = "pending" | "partial" | "remitted";

export type MaintenanceType =
  | "pms"
  | "repair"
  | "registration"
  | "insurance"
  | "other";

export type ExpenseCategory =
  | "fuel"
  | "salary"
  | "maintenance"
  | "toll"
  | "parking"
  | "other";

export interface LatLng {
  lat: number;
  lng: number;
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  plan: "free" | "starter" | "growth";
  currency: string; // "PHP"
  created_at: string;
}

export interface Profile {
  id: string;
  org_id: string;
  full_name: string;
  role: Role;
  phone: string | null;
  avatar_url: string | null;
}

export interface Customer {
  id: string;
  org_id: string;
  name: string;
  contact_person: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  notes: string | null;
  created_at: string;
}

export interface Driver {
  id: string;
  org_id: string;
  full_name: string;
  phone: string | null;
  license_no: string | null;
  status: DriverStatus;
  rating: number; // 0-5
  created_at: string;
}

export interface Vehicle {
  id: string;
  org_id: string;
  plate_no: string;
  type: VehicleType;
  make: string | null;
  model: string | null;
  year: number | null;
  capacity_kg: number | null;
  fuel_type: "gasoline" | "diesel" | "electric" | null;
  status: VehicleStatus;
  odometer_km: number;
  registration_expiry: string | null;
  insurance_expiry: string | null;
  created_at: string;
}

export interface Order {
  id: string;
  org_id: string;
  tracking_code: string;
  customer_id: string | null;

  sender_name: string;
  sender_phone: string | null;
  sender_address: string;
  pickup: LatLng | null;

  recipient_name: string;
  recipient_phone: string | null;
  recipient_address: string;
  dropoff: LatLng | null;

  package_desc: string | null;
  weight_kg: number | null;
  declared_value: number | null;

  service_type: ServiceType;
  status: OrderStatus;

  payment_method: PaymentMethod;
  cod_amount: number; // amount to collect (0 if not COD)
  cod_collected: boolean;
  cod_collected_at: string | null;
  shipping_fee: number;

  driver_id: string | null;
  vehicle_id: string | null;
  route_id: string | null;

  scheduled_at: string | null;
  picked_up_at: string | null;
  delivered_at: string | null;
  notes: string | null;
  created_at: string;
}

export interface OrderEvent {
  id: string;
  order_id: string;
  status: OrderStatus;
  note: string | null;
  location: LatLng | null;
  created_by: string | null;
  created_at: string;
}

export interface RouteStop {
  id: string;
  route_id: string;
  order_id: string;
  sequence: number;
  type: "pickup" | "dropoff";
  address: string;
  location: LatLng;
  eta: string | null;
  completed_at: string | null;
}

export interface DeliveryRoute {
  id: string;
  org_id: string;
  name: string;
  driver_id: string | null;
  vehicle_id: string | null;
  date: string;
  status: RouteStatus;
  total_distance_km: number;
  total_stops: number;
  optimized: boolean;
  created_at: string;
}

export interface DriverLocation {
  driver_id: string;
  org_id: string;
  location: LatLng;
  heading: number | null;
  speed_kph: number | null;
  recorded_at: string;
}

export interface ProofOfDelivery {
  id: string;
  order_id: string;
  org_id: string;
  signature_url: string | null; // data URL in demo mode
  photo_url: string | null;
  received_by: string;
  location: LatLng | null;
  notes: string | null;
  created_at: string;
}

export interface CodRemittance {
  id: string;
  org_id: string;
  driver_id: string;
  period_start: string;
  period_end: string;
  amount_expected: number;
  amount_remitted: number;
  status: RemittanceStatus;
  method: PaymentMethod | null;
  reference_no: string | null;
  remitted_at: string | null;
  created_at: string;
}

export interface Invoice {
  id: string;
  org_id: string;
  customer_id: string;
  invoice_no: string;
  status: InvoiceStatus;
  subtotal: number;
  tax: number;
  total: number;
  issued_at: string;
  due_at: string;
  paid_at: string | null;
  notes: string | null;
  items: InvoiceItem[];
}

export interface InvoiceItem {
  id: string;
  description: string;
  order_id: string | null;
  qty: number;
  unit_price: number;
  amount: number;
}

export interface MaintenanceRecord {
  id: string;
  org_id: string;
  vehicle_id: string;
  type: MaintenanceType;
  description: string;
  cost: number;
  odometer_km: number | null;
  service_date: string;
  next_due_date: string | null;
  status: "scheduled" | "in_progress" | "done";
  vendor: string | null;
}

export interface Expense {
  id: string;
  org_id: string;
  vehicle_id: string | null;
  driver_id: string | null;
  category: ExpenseCategory;
  amount: number;
  description: string | null;
  incurred_at: string;
}

export interface Attendance {
  id: string;
  org_id: string;
  driver_id: string;
  date: string;
  clock_in: string | null;
  clock_out: string | null;
  trips: number;
  notes: string | null;
}
