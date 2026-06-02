import { db, resetDemo } from "./demo/store";
import { newTrackingCode } from "./format";
import { distanceKm, uid } from "./utils";
import type {
  Order,
  OrderStatus,
  Driver,
  Vehicle,
  Customer,
  OrderEvent,
  ProofOfDelivery,
  LatLng,
  ServiceType,
  PaymentMethod,
} from "./types";

// ---------------------------------------------------------------------------
// Enriched view types
// ---------------------------------------------------------------------------
export interface OrderWithRelations extends Order {
  customer: Customer | null;
  driver: Driver | null;
  vehicle: Vehicle | null;
  events: OrderEvent[];
  pod: ProofOfDelivery | null;
}

function enrich(o: Order): OrderWithRelations {
  const data = db();
  return {
    ...o,
    customer: data.customers.find((c) => c.id === o.customer_id) ?? null,
    driver: data.drivers.find((d) => d.id === o.driver_id) ?? null,
    vehicle: data.vehicles.find((v) => v.id === o.vehicle_id) ?? null,
    events: data.events
      .filter((e) => e.order_id === o.id)
      .sort((a, b) => +new Date(a.created_at) - +new Date(b.created_at)),
    pod: data.pods.find((p) => p.order_id === o.id) ?? null,
  };
}

// ---------------------------------------------------------------------------
// Org / profile
// ---------------------------------------------------------------------------
export function getOrg() {
  return db().org;
}
export function getProfile() {
  return db().profile;
}

// ---------------------------------------------------------------------------
// Orders
// ---------------------------------------------------------------------------
export interface OrderFilter {
  status?: OrderStatus | "all";
  search?: string;
  driverId?: string;
}

export function getOrders(filter: OrderFilter = {}): OrderWithRelations[] {
  let list = [...db().orders];
  if (filter.status && filter.status !== "all") {
    list = list.filter((o) => o.status === filter.status);
  }
  if (filter.driverId) list = list.filter((o) => o.driver_id === filter.driverId);
  if (filter.search) {
    const q = filter.search.toLowerCase();
    list = list.filter(
      (o) =>
        o.tracking_code.toLowerCase().includes(q) ||
        o.recipient_name.toLowerCase().includes(q) ||
        o.sender_name.toLowerCase().includes(q) ||
        o.recipient_address.toLowerCase().includes(q),
    );
  }
  list.sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at));
  return list.map(enrich);
}

export function getOrder(id: string): OrderWithRelations | null {
  const o = db().orders.find((x) => x.id === id);
  return o ? enrich(o) : null;
}

export function getOrderByTracking(code: string): OrderWithRelations | null {
  const o = db().orders.find(
    (x) => x.tracking_code.toLowerCase() === code.toLowerCase().trim(),
  );
  return o ? enrich(o) : null;
}

export interface CreateOrderInput {
  customer_id?: string | null;
  sender_name: string;
  sender_phone?: string;
  sender_address: string;
  pickup?: LatLng | null;
  recipient_name: string;
  recipient_phone?: string;
  recipient_address: string;
  dropoff?: LatLng | null;
  package_desc?: string;
  weight_kg?: number;
  declared_value?: number;
  service_type: ServiceType;
  payment_method: PaymentMethod;
  cod_amount?: number;
  shipping_fee: number;
  notes?: string;
}

export function createOrder(input: CreateOrderInput): OrderWithRelations {
  const data = db();
  const id = uid("ord");
  const code = newTrackingCode();
  const order: Order = {
    id,
    org_id: data.org.id,
    tracking_code: code,
    customer_id: input.customer_id ?? null,
    sender_name: input.sender_name,
    sender_phone: input.sender_phone ?? null,
    sender_address: input.sender_address,
    pickup: input.pickup ?? null,
    recipient_name: input.recipient_name,
    recipient_phone: input.recipient_phone ?? null,
    recipient_address: input.recipient_address,
    dropoff: input.dropoff ?? null,
    package_desc: input.package_desc ?? null,
    weight_kg: input.weight_kg ?? null,
    declared_value: input.declared_value ?? null,
    service_type: input.service_type,
    status: "pending",
    payment_method: input.payment_method,
    cod_amount: input.payment_method === "cod" ? input.cod_amount ?? 0 : 0,
    cod_collected: false,
    cod_collected_at: null,
    shipping_fee: input.shipping_fee,
    driver_id: null,
    vehicle_id: null,
    route_id: null,
    scheduled_at: null,
    picked_up_at: null,
    delivered_at: null,
    notes: input.notes ?? null,
    created_at: new Date().toISOString(),
  };
  data.orders.unshift(order);
  data.events.push({
    id: uid("evt"),
    order_id: id,
    status: "pending",
    note: "Booking received",
    location: null,
    created_by: data.profile.id,
    created_at: order.created_at,
  });
  return enrich(order);
}

/** Auto-assign: nearest available driver + smallest vehicle that fits weight. */
export function autoAssign(orderId: string): OrderWithRelations | null {
  const data = db();
  const order = data.orders.find((o) => o.id === orderId);
  if (!order) return null;

  const available = data.drivers.filter((d) => d.status !== "off_duty");
  const candidates = available.length ? available : data.drivers;

  // rank by proximity of their last known location to the pickup point
  let best: Driver | null = null;
  let bestScore = Infinity;
  for (const d of candidates) {
    const loc = data.locations.find((l) => l.driver_id === d.id)?.location;
    const score = loc && order.pickup ? distanceKm(loc, order.pickup) : Math.random() * 10;
    const adjusted = d.status === "available" ? score : score + 5; // prefer free drivers
    if (adjusted < bestScore) {
      bestScore = adjusted;
      best = d;
    }
  }

  const weight = order.weight_kg ?? 1;
  const fit = data.vehicles
    .filter((v) => v.status === "active" && (v.capacity_kg ?? 0) >= weight)
    .sort((a, b) => (a.capacity_kg ?? 0) - (b.capacity_kg ?? 0))[0];

  if (best) {
    order.driver_id = best.id;
    best.status = "on_trip";
  }
  if (fit) order.vehicle_id = fit.id;
  return setStatus(orderId, "assigned", "Auto-assigned to the nearest available driver");
}

export function assignOrder(
  orderId: string,
  driverId: string,
  vehicleId?: string,
): OrderWithRelations | null {
  const data = db();
  const order = data.orders.find((o) => o.id === orderId);
  if (!order) return null;
  order.driver_id = driverId;
  if (vehicleId) order.vehicle_id = vehicleId;
  const driver = data.drivers.find((d) => d.id === driverId);
  if (driver) driver.status = "on_trip";
  return setStatus(orderId, "assigned", "Manually assigned");
}

export function setStatus(
  orderId: string,
  status: OrderStatus,
  note?: string,
  location?: LatLng | null,
): OrderWithRelations | null {
  const data = db();
  const order = data.orders.find((o) => o.id === orderId);
  if (!order) return null;
  order.status = status;
  const ts = new Date().toISOString();
  if (status === "picked_up") order.picked_up_at = ts;
  if (status === "delivered") {
    order.delivered_at = ts;
    if (order.payment_method === "cod") {
      order.cod_collected = true;
      order.cod_collected_at = ts;
    }
    // free up the driver
    const drv = data.drivers.find((d) => d.id === order.driver_id);
    if (drv && !data.orders.some((o) => o.driver_id === drv.id && ["assigned", "picked_up", "in_transit"].includes(o.status) && o.id !== orderId)) {
      drv.status = "available";
    }
  }
  data.events.push({
    id: uid("evt"),
    order_id: orderId,
    status,
    note: note ?? null,
    location: location ?? null,
    created_by: data.profile.id,
    created_at: ts,
  });
  return enrich(order);
}

export function addPod(
  orderId: string,
  input: { signature_url?: string | null; photo_url?: string | null; received_by: string; notes?: string; location?: LatLng | null },
): ProofOfDelivery | null {
  const data = db();
  const order = data.orders.find((o) => o.id === orderId);
  if (!order) return null;
  const existing = data.pods.find((p) => p.order_id === orderId);
  const pod: ProofOfDelivery = {
    id: existing?.id ?? uid("pod"),
    order_id: orderId,
    org_id: data.org.id,
    signature_url: input.signature_url ?? null,
    photo_url: input.photo_url ?? null,
    received_by: input.received_by,
    location: input.location ?? order.dropoff ?? null,
    notes: input.notes ?? null,
    created_at: new Date().toISOString(),
  };
  if (existing) Object.assign(existing, pod);
  else data.pods.push(pod);
  if (order.status !== "delivered") setStatus(orderId, "delivered", "Proof of delivery captured", pod.location);
  return pod;
}

// ---------------------------------------------------------------------------
// Drivers / vehicles / customers
// ---------------------------------------------------------------------------
export function getDrivers(): (Driver & { activeOrders: number; locationAge: string | null })[] {
  const data = db();
  return data.drivers.map((d) => ({
    ...d,
    activeOrders: data.orders.filter(
      (o) => o.driver_id === d.id && ["assigned", "picked_up", "in_transit"].includes(o.status),
    ).length,
    locationAge: data.locations.find((l) => l.driver_id === d.id)?.recorded_at ?? null,
  }));
}
export function getDriver(id: string) {
  return db().drivers.find((d) => d.id === id) ?? null;
}
export function getVehicles() {
  return db().vehicles;
}
export function getCustomers() {
  const data = db();
  return data.customers.map((c) => {
    const orders = data.orders.filter((o) => o.customer_id === c.id);
    return {
      ...c,
      orderCount: orders.length,
      totalBilled: orders.reduce((s, o) => s + o.shipping_fee, 0),
      lastOrder: orders.sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at))[0]?.created_at ?? null,
    };
  });
}
export function getCustomer(id: string) {
  const data = db();
  const customer = data.customers.find((c) => c.id === id);
  if (!customer) return null;
  return { customer, orders: getOrders().filter((o) => o.customer_id === id) };
}

export function getDriverLocations() {
  const data = db();
  return data.locations.map((l) => ({
    ...l,
    driver: data.drivers.find((d) => d.id === l.driver_id)!,
    order: data.orders.find(
      (o) => o.driver_id === l.driver_id && ["picked_up", "in_transit"].includes(o.status),
    ) ?? null,
  }));
}

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------
export function getRoutes() {
  const data = db();
  return data.routes.map((r) => ({
    ...r,
    driver: data.drivers.find((d) => d.id === r.driver_id) ?? null,
    vehicle: data.vehicles.find((v) => v.id === r.vehicle_id) ?? null,
    stops: data.stops
      .filter((s) => s.route_id === r.id)
      .sort((a, b) => a.sequence - b.sequence),
  }));
}

/**
 * Optimize a route's stop order with a nearest-neighbor heuristic, starting
 * from the driver's last known location (or the first stop). Recomputes the
 * sequence, cumulative ETAs, and total distance. Returns { before, after } km.
 */
export function optimizeRoute(routeId: string): { before: number; after: number } | null {
  const data = db();
  const route = data.routes.find((r) => r.id === routeId);
  if (!route) return null;
  const stops = data.stops.filter((s) => s.route_id === routeId);
  if (stops.length < 2) return null;

  // distance of the current order
  const pathKm = (seq: typeof stops) => {
    let total = 0;
    for (let i = 1; i < seq.length; i++) total += distanceKm(seq[i - 1].location, seq[i].location);
    return total;
  };
  const before = pathKm([...stops].sort((a, b) => a.sequence - b.sequence));

  const start =
    data.locations.find((l) => l.driver_id === route.driver_id)?.location ?? stops[0].location;
  const remaining = [...stops];
  const ordered: typeof stops = [];
  let cursor = start;
  while (remaining.length) {
    let bestIdx = 0;
    let bestDist = Infinity;
    remaining.forEach((s, i) => {
      const d = distanceKm(cursor, s.location);
      if (d < bestDist) { bestDist = d; bestIdx = i; }
    });
    const [next] = remaining.splice(bestIdx, 1);
    ordered.push(next);
    cursor = next.location;
  }

  // reassign sequence + cumulative ETA (22 kph travel + 5 min/stop dwell)
  let cumMin = 0;
  let prev = start;
  ordered.forEach((s, i) => {
    cumMin += (distanceKm(prev, s.location) / 22) * 60 + 5;
    s.sequence = i + 1;
    s.eta = new Date(Date.now() + cumMin * 60_000).toISOString();
    prev = s.location;
  });

  const after = pathKm(ordered);
  route.total_distance_km = Math.round(after * 10) / 10;
  route.optimized = true;
  return { before: Math.round(before * 10) / 10, after: Math.round(after * 10) / 10 };
}

// ---------------------------------------------------------------------------
// COD / invoices / fleet / expenses / attendance
// ---------------------------------------------------------------------------
export function getRemittances() {
  const data = db();
  return data.remittances.map((r) => ({
    ...r,
    driver: data.drivers.find((d) => d.id === r.driver_id)!,
  }));
}

export function remit(remId: string, amount: number, method: PaymentMethod, ref: string) {
  const data = db();
  const rem = data.remittances.find((r) => r.id === remId);
  if (!rem) return null;
  rem.amount_remitted = Math.min(rem.amount_expected, rem.amount_remitted + amount);
  rem.method = method;
  rem.reference_no = ref;
  rem.status = rem.amount_remitted >= rem.amount_expected ? "remitted" : "partial";
  rem.remitted_at = new Date().toISOString();
  return rem;
}

export function getInvoices() {
  const data = db();
  return data.invoices.map((inv) => ({
    ...inv,
    customer: data.customers.find((c) => c.id === inv.customer_id)!,
  }));
}
export function getInvoice(id: string) {
  const data = db();
  const inv = data.invoices.find((i) => i.id === id);
  if (!inv) return null;
  return { ...inv, customer: data.customers.find((c) => c.id === inv.customer_id)! };
}

export function getMaintenance() {
  const data = db();
  return data.maintenance.map((m) => ({
    ...m,
    vehicle: data.vehicles.find((v) => v.id === m.vehicle_id)!,
  }));
}
export function getExpenses() {
  return db().expenses;
}
export function getAttendance() {
  const data = db();
  return data.attendance.map((a) => ({
    ...a,
    driver: data.drivers.find((d) => d.id === a.driver_id)!,
  }));
}

export function resetDemoData() {
  resetDemo();
}
