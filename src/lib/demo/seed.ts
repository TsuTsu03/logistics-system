import type {
  Organization,
  Profile,
  Customer,
  Driver,
  Vehicle,
  Order,
  OrderEvent,
  DeliveryRoute,
  RouteStop,
  DriverLocation,
  ProofOfDelivery,
  CodRemittance,
  Invoice,
  MaintenanceRecord,
  Expense,
  Attendance,
  OrderStatus,
  ServiceType,
  PaymentMethod,
  VehicleType,
  LatLng,
} from "@/lib/types";

export interface DemoDB {
  org: Organization;
  profile: Profile;
  customers: Customer[];
  drivers: Driver[];
  vehicles: Vehicle[];
  orders: Order[];
  events: OrderEvent[];
  routes: DeliveryRoute[];
  stops: RouteStop[];
  locations: DriverLocation[];
  pods: ProofOfDelivery[];
  remittances: CodRemittance[];
  invoices: Invoice[];
  maintenance: MaintenanceRecord[];
  expenses: Expense[];
  attendance: Attendance[];
}

// ---- deterministic PRNG so the demo is stable across renders ----------------
function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rng = mulberry32(20260602);
const rand = () => rng();
const pick = <T,>(arr: T[]): T => arr[Math.floor(rand() * arr.length)];
const randInt = (min: number, max: number) =>
  Math.floor(rand() * (max - min + 1)) + min;
const chance = (p: number) => rand() < p;

const ORG_ID = "org_demo";
const now = Date.now();
const DAY = 86_400_000;
const iso = (msAgo: number) => new Date(now - msAgo).toISOString();
const isoAhead = (msAhead: number) => new Date(now + msAhead).toISOString();

// ---- Metro Manila cities w/ rough centers -----------------------------------
const CITIES: { name: string; c: LatLng }[] = [
  { name: "Makati", c: { lat: 14.5547, lng: 121.0244 } },
  { name: "Quezon City", c: { lat: 14.676, lng: 121.0437 } },
  { name: "Manila", c: { lat: 14.5995, lng: 120.9842 } },
  { name: "Pasig", c: { lat: 14.5764, lng: 121.0851 } },
  { name: "Taguig (BGC)", c: { lat: 14.5176, lng: 121.0509 } },
  { name: "Mandaluyong", c: { lat: 14.5794, lng: 121.0359 } },
  { name: "Caloocan", c: { lat: 14.6499, lng: 120.9809 } },
  { name: "Parañaque", c: { lat: 14.4793, lng: 121.0198 } },
  { name: "Marikina", c: { lat: 14.6507, lng: 121.1029 } },
  { name: "Pasay", c: { lat: 14.5378, lng: 121.0014 } },
  { name: "Muntinlupa", c: { lat: 14.4081, lng: 121.0415 } },
  { name: "Valenzuela", c: { lat: 14.7011, lng: 120.983 } },
];
const BARANGAYS = [
  "Brgy. San Antonio",
  "Brgy. Poblacion",
  "Brgy. Bagong Silang",
  "Brgy. Sto. Niño",
  "Brgy. Maligaya",
  "Brgy. Pinagbuhatan",
  "Brgy. Sta. Cruz",
  "Brgy. Holy Spirit",
  "Brgy. Western Bicutan",
  "Brgy. Addition Hills",
];
function jitter(c: LatLng): LatLng {
  return {
    lat: c.lat + (rand() - 0.5) * 0.05,
    lng: c.lng + (rand() - 0.5) * 0.05,
  };
}
function address(city: { name: string; c: LatLng }) {
  const num = randInt(1, 250);
  const streets = [
    "Rizal St.",
    "Mabini Ave.",
    "Bonifacio St.",
    "P. Tuazon Blvd.",
    "Aurora Blvd.",
    "Katipunan Ave.",
    "Shaw Blvd.",
    "Ortigas Ave.",
    "C. Raymundo Ave.",
  ];
  return `${num} ${pick(streets)}, ${pick(BARANGAYS)}, ${city.name}`;
}

// ---- name pools -------------------------------------------------------------
const FIRST = [
  "Juan", "Maria", "Jose", "Ana", "Pedro", "Rosa", "Mark", "Jenny", "Carlo",
  "Liza", "Ronnie", "Grace", "Nestor", "Divine", "Bong", "Aileen", "Rey",
  "Cherry", "Dennis", "Joy",
];
const LAST = [
  "Santos", "Reyes", "Cruz", "Bautista", "Garcia", "Mendoza", "Torres",
  "Flores", "Ramos", "Aquino", "Castillo", "Villanueva", "Domingo", "Salazar",
];
const fullName = () => `${pick(FIRST)} ${pick(LAST)}`;
const phone = () => `09${randInt(10, 99)}${randInt(1000000, 9999999)}`;

const BUSINESSES = [
  "Aling Nena Sari-Sari",
  "Manila Gadgets Hub",
  "Cebuana Online Shop",
  "Tindahan ni Mang Juan",
  "Bahay Kubo Furniture",
  "Pinoy Pharma Distribution",
  "Suki Hardware Supply",
  "Kuya Bert Auto Parts",
  "Lola's Kakanin PH",
  "Metro Fashion Outlet",
  "Tech Haven Computers",
  "Green Grocer Fresh Mart",
  "BabyLove Essentials",
  "Pinas Print & Supplies",
  "Quezon Frozen Goods",
];
const PACKAGES = [
  "Documents / envelope",
  "Small parcel (gadget)",
  "Apparel / clothing",
  "Frozen goods (chilled)",
  "Furniture - knockdown",
  "Hardware supplies",
  "Pharma supplies",
  "Food items",
  "Auto parts",
  "Appliance - medium",
];

// ---- generators -------------------------------------------------------------
export function generateDemoData(): DemoDB {
  const org: Organization = {
    id: ORG_ID,
    name: "Biyahero Express",
    slug: "biyahero-express",
    logo_url: null,
    plan: "growth",
    currency: "PHP",
    created_at: iso(180 * DAY),
  };

  const profile: Profile = {
    id: "user_demo",
    org_id: ORG_ID,
    full_name: "Den Jansen Flores",
    role: "owner",
    phone: "09171234567",
    avatar_url: null,
  };

  const customers: Customer[] = BUSINESSES.map((name, i) => {
    const city = pick(CITIES);
    return {
      id: `cus_${i + 1}`,
      org_id: ORG_ID,
      name,
      contact_person: fullName(),
      phone: phone(),
      email: `${name.toLowerCase().replace(/[^a-z]+/g, ".").slice(0, 18)}@gmail.com`,
      address: address(city),
      notes: chance(0.3) ? "Regular client — weekly bookings." : null,
      created_at: iso(randInt(30, 170) * DAY),
    };
  });

  const DRIVER_NAMES = [
    "Ronnie Salazar", "Nestor Domingo", "Bong Villanueva", "Rey Aquino",
    "Dennis Ramos", "Carlo Mendoza", "Mark Torres", "Pedro Castillo",
  ];
  const drivers: Driver[] = DRIVER_NAMES.map((full_name, i) => ({
    id: `drv_${i + 1}`,
    org_id: ORG_ID,
    full_name,
    phone: phone(),
    license_no: `N0${randInt(1, 9)}-${randInt(10, 99)}-${randInt(100000, 999999)}`,
    status: pick(["available", "on_trip", "off_duty", "available", "on_trip"] as const),
    rating: Math.round((3.8 + rand() * 1.2) * 10) / 10,
    created_at: iso(randInt(30, 160) * DAY),
  }));

  const PLATES = ["NBC", "ABA", "CAH", "DAR", "NGT", "TYR", "PXL", "WMV", "ZKD", "GBT"];
  const vTypes: VehicleType[] = [
    "motorcycle", "motorcycle", "motorcycle", "l300", "l300", "van", "van",
    "closed_van", "truck", "truck",
  ];
  const vehicles: Vehicle[] = vTypes.map((type, i) => {
    const fuel = type === "motorcycle" ? "gasoline" : "diesel";
    return {
      id: `veh_${i + 1}`,
      org_id: ORG_ID,
      plate_no: `${PLATES[i]} ${randInt(1000, 9999)}`,
      type,
      make: pick(["Toyota", "Mitsubishi", "Isuzu", "Honda", "Suzuki"]),
      model: pick(["HiAce", "L300", "Canter", "Click", "Multicab", "Elf"]),
      year: randInt(2015, 2024),
      capacity_kg: { motorcycle: 20, sedan: 200, l300: 1000, van: 1500, closed_van: 3000, truck: 8000 }[type],
      fuel_type: fuel,
      status: chance(0.15) ? "maintenance" : "active",
      odometer_km: randInt(20_000, 180_000),
      // a couple of expiries fall within 30 days to trigger alerts
      registration_expiry: isoAhead(randInt(-10, 90) * DAY),
      insurance_expiry: isoAhead(randInt(5, 200) * DAY),
      created_at: iso(randInt(60, 400) * DAY),
    };
  });

  const statuses: { s: OrderStatus; w: number }[] = [
    { s: "pending", w: 14 },
    { s: "assigned", w: 8 },
    { s: "picked_up", w: 6 },
    { s: "in_transit", w: 12 },
    { s: "delivered", w: 48 },
    { s: "failed", w: 4 },
    { s: "cancelled", w: 3 },
  ];
  const weighted: OrderStatus[] = statuses.flatMap(({ s, w }) => Array(w).fill(s));

  const orders: Order[] = [];
  const events: OrderEvent[] = [];
  const pods: ProofOfDelivery[] = [];

  const TOTAL_ORDERS = 64;
  for (let i = 0; i < TOTAL_ORDERS; i++) {
    const status = pick(weighted);
    const fromCity = pick(CITIES);
    const toCity = pick(CITIES);
    const customer = pick(customers);
    const service = pick(["same_day", "next_day", "standard", "next_day"] as const) as ServiceType;
    const isCod = chance(0.62);
    const payment: PaymentMethod = isCod
      ? "cod"
      : pick(["gcash", "maya", "bank", "prepaid"] as const);
    const cod_amount = isCod ? randInt(150, 8500) : 0;
    const shipping_fee = { same_day: randInt(120, 320), next_day: randInt(90, 220), standard: randInt(60, 160) }[service];
    const createdAgo = randInt(0, 21) * DAY + randInt(0, DAY);
    const delivered = status === "delivered";
    const assigned = ["assigned", "picked_up", "in_transit", "delivered", "failed"].includes(status);
    const driver = assigned ? pick(drivers) : null;
    const vehicle = assigned ? pick(vehicles) : null;

    const pickup = jitter(fromCity.c);
    const dropoff = jitter(toCity.c);
    const order: Order = {
      id: `ord_${i + 1}`,
      org_id: ORG_ID,
      tracking_code: `BYH-${String(100000 + i)}`,
      customer_id: chance(0.8) ? customer.id : null,
      sender_name: customer.name,
      sender_phone: customer.phone,
      sender_address: `${fromCity.name} — ${address(fromCity).split(",")[0]}`,
      pickup,
      recipient_name: fullName(),
      recipient_phone: phone(),
      recipient_address: address(toCity),
      dropoff,
      package_desc: pick(PACKAGES),
      weight_kg: Math.round((rand() * 25 + 0.5) * 10) / 10,
      declared_value: chance(0.5) ? randInt(300, 15000) : null,
      service_type: service,
      status,
      payment_method: payment,
      cod_amount,
      cod_collected: delivered && isCod && chance(0.85),
      cod_collected_at: null,
      shipping_fee,
      driver_id: driver?.id ?? null,
      vehicle_id: vehicle?.id ?? null,
      route_id: null,
      scheduled_at: isoAhead(randInt(-2, 3) * DAY),
      picked_up_at: ["picked_up", "in_transit", "delivered"].includes(status)
        ? iso(createdAgo - randInt(1, 6) * 3_600_000)
        : null,
      delivered_at: delivered ? iso(createdAgo - randInt(6, 30) * 3_600_000) : null,
      notes: null,
      created_at: iso(createdAgo),
    };
    if (order.cod_collected) order.cod_collected_at = order.delivered_at;
    orders.push(order);

    // build event timeline up to current status
    const flow: OrderStatus[] = ["pending", "assigned", "picked_up", "in_transit", "delivered"];
    const endIdx = flow.indexOf(status) === -1 ? flow.indexOf("in_transit") : flow.indexOf(status);
    flow.slice(0, endIdx + 1).forEach((st, idx) => {
      events.push({
        id: `evt_${i}_${idx}`,
        order_id: order.id,
        status: st,
        note: null,
        location: st === "picked_up" ? pickup : st === "delivered" ? dropoff : null,
        created_by: profile.id,
        created_at: iso(createdAgo - idx * 3_600_000),
      });
    });
    if (status === "failed") {
      events.push({
        id: `evt_${i}_fail`,
        order_id: order.id,
        status: "failed",
        note: pick(["No one at the address", "Recipient unreachable", "Refused — wrong item"]),
        location: dropoff,
        created_by: driver?.id ?? null,
        created_at: iso(createdAgo - 2 * 3_600_000),
      });
    }

    if (delivered) {
      pods.push({
        id: `pod_${i + 1}`,
        order_id: order.id,
        org_id: ORG_ID,
        signature_url: null,
        photo_url: null,
        received_by: chance(0.7) ? order.recipient_name : `${fullName()} (household member)`,
        location: dropoff,
        notes: null,
        created_at: order.delivered_at!,
      });
    }
  }

  // ---- live locations for on-trip drivers -----------------------------------
  const locations: DriverLocation[] = drivers
    .filter((d) => d.status === "on_trip")
    .map((d) => {
      const c = jitter(pick(CITIES).c);
      return {
        driver_id: d.id,
        org_id: ORG_ID,
        location: c,
        heading: randInt(0, 359),
        speed_kph: randInt(0, 60),
        recorded_at: iso(randInt(0, 5) * 60_000),
      };
    });

  // ---- routes (multi-stop) ---------------------------------------------------
  const routes: DeliveryRoute[] = [];
  const stops: RouteStop[] = [];
  for (let r = 0; r < 4; r++) {
    const driver = drivers[r];
    const vehicle = vehicles[r + 2];
    const routeOrders = orders
      .filter((o) => ["assigned", "picked_up", "in_transit"].includes(o.status))
      .slice(r * 2, r * 2 + randInt(3, 5));
    if (routeOrders.length === 0) continue;
    const routeId = `rt_${r + 1}`;
    let dist = 0;
    routeOrders.forEach((o, idx) => {
      o.route_id = routeId;
      stops.push({
        id: `stp_${r}_${idx}`,
        route_id: routeId,
        order_id: o.id,
        sequence: idx + 1,
        type: "dropoff",
        address: o.recipient_address,
        location: o.dropoff!,
        eta: isoAhead((idx + 1) * 25 * 60_000),
        completed_at: null,
      });
      dist += randInt(4, 14);
    });
    routes.push({
      id: routeId,
      org_id: ORG_ID,
      name: `Route ${r + 1} — ${pick(CITIES).name} loop`,
      driver_id: driver.id,
      vehicle_id: vehicle.id,
      date: new Date(now).toISOString().slice(0, 10),
      status: pick(["planned", "active", "active"] as const),
      total_distance_km: dist,
      total_stops: routeOrders.length,
      optimized: chance(0.5),
      created_at: iso(randInt(0, 2) * DAY),
    });
  }

  // ---- COD remittances per driver -------------------------------------------
  const remittances: CodRemittance[] = drivers.slice(0, 6).map((d, i) => {
    const collected = orders
      .filter((o) => o.driver_id === d.id && o.cod_collected)
      .reduce((s, o) => s + o.cod_amount, 0);
    const expected = collected || randInt(2000, 18000);
    const status = i % 3 === 0 ? "pending" : i % 3 === 1 ? "partial" : "remitted";
    const remitted = status === "remitted" ? expected : status === "partial" ? Math.round(expected * 0.6) : 0;
    return {
      id: `rem_${i + 1}`,
      org_id: ORG_ID,
      driver_id: d.id,
      period_start: iso(7 * DAY),
      period_end: iso(0),
      amount_expected: expected,
      amount_remitted: remitted,
      status,
      method: status === "pending" ? null : pick(["gcash", "maya", "bank"] as const),
      reference_no: status === "pending" ? null : `REF${randInt(100000, 999999)}`,
      remitted_at: status === "remitted" ? iso(randInt(0, 2) * DAY) : null,
      created_at: iso(7 * DAY),
    };
  });

  // ---- invoices --------------------------------------------------------------
  const invoices: Invoice[] = customers.slice(0, 10).map((c, i) => {
    const itemCount = randInt(2, 6);
    const items = Array.from({ length: itemCount }).map((_, j) => {
      const qty = randInt(1, 12);
      const unit = randInt(80, 320);
      return {
        id: `ii_${i}_${j}`,
        description: `${pick(PACKAGES)} delivery`,
        order_id: null,
        qty,
        unit_price: unit,
        amount: qty * unit,
      };
    });
    const subtotal = items.reduce((s, it) => s + it.amount, 0);
    const tax = Math.round(subtotal * 0.12);
    const status = pick(["draft", "sent", "paid", "paid", "overdue"] as const);
    const issuedAgo = randInt(2, 45) * DAY;
    return {
      id: `inv_${i + 1}`,
      org_id: ORG_ID,
      customer_id: c.id,
      invoice_no: `INV-2026-${String(1001 + i)}`,
      status,
      subtotal,
      tax,
      total: subtotal + tax,
      issued_at: iso(issuedAgo),
      due_at: iso(issuedAgo - 15 * DAY),
      paid_at: status === "paid" ? iso(issuedAgo - randInt(1, 14) * DAY) : null,
      notes: null,
      items,
    };
  });

  // ---- maintenance -----------------------------------------------------------
  const maintenance: MaintenanceRecord[] = [];
  vehicles.forEach((v, i) => {
    maintenance.push({
      id: `mnt_${i + 1}`,
      org_id: ORG_ID,
      vehicle_id: v.id,
      type: "pms",
      description: "Preventive maintenance — change oil, filter, brake check",
      cost: randInt(1500, 6500),
      odometer_km: v.odometer_km - randInt(500, 4000),
      service_date: iso(randInt(20, 80) * DAY),
      next_due_date: isoAhead(randInt(-5, 40) * DAY),
      status: "done",
      vendor: pick(["Casa Service", "Auto Pro Garage", "QuickLube PH"]),
    });
    if (v.status === "maintenance") {
      maintenance.push({
        id: `mnt_active_${i + 1}`,
        org_id: ORG_ID,
        vehicle_id: v.id,
        type: "repair",
        description: pick(["Brake pad replacement", "Aircon repair", "Clutch overhaul"]),
        cost: randInt(3000, 18000),
        odometer_km: v.odometer_km,
        service_date: iso(randInt(0, 3) * DAY),
        next_due_date: null,
        status: "in_progress",
        vendor: "Auto Pro Garage",
      });
    }
  });

  // ---- expenses (last 30 days) ----------------------------------------------
  const expenses: Expense[] = [];
  for (let i = 0; i < 80; i++) {
    const cat = pick(["fuel", "fuel", "fuel", "salary", "maintenance", "toll", "parking"] as const);
    const v = chance(0.7) ? pick(vehicles) : null;
    expenses.push({
      id: `exp_${i + 1}`,
      org_id: ORG_ID,
      vehicle_id: v?.id ?? null,
      driver_id: chance(0.4) ? pick(drivers).id : null,
      category: cat,
      amount:
        cat === "salary"
          ? randInt(600, 1200)
          : cat === "fuel"
          ? randInt(500, 3500)
          : cat === "maintenance"
          ? randInt(800, 6000)
          : randInt(30, 250),
      description: cat === "fuel" ? "Diesel/gas refill" : cat,
      incurred_at: iso(randInt(0, 30) * DAY),
    });
  }

  // ---- attendance (today + drivers) -----------------------------------------
  const today = new Date(now).toISOString().slice(0, 10);
  const attendance: Attendance[] = drivers.map((d, i) => ({
    id: `att_${i + 1}`,
    org_id: ORG_ID,
    driver_id: d.id,
    date: today,
    clock_in: d.status === "off_duty" ? null : iso(randInt(4, 9) * 3_600_000),
    clock_out: null,
    trips: randInt(0, 9),
    notes: null,
  }));

  return {
    org,
    profile,
    customers,
    drivers,
    vehicles,
    orders,
    events,
    routes,
    stops,
    locations,
    pods,
    remittances,
    invoices,
    maintenance,
    expenses,
    attendance,
  };
}
