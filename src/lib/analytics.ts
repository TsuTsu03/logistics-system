import { db } from "./demo/store";
import { getOrders } from "./data";
import type { OrderStatus, ExpenseCategory } from "./types";

const DAY = 86_400_000;

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}
function sameMonth(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
}

export interface Dashboard {
  kpis: {
    ordersToday: number;
    deliveredToday: number;
    activeDeliveries: number;
    pendingBookings: number;
    successRate: number;
    revenueMonth: number;
    codOnRoad: number;
    codToRemit: number;
    availableDrivers: number;
    totalDrivers: number;
    fleetActive: number;
    fleetTotal: number;
    docAlerts: number;
  };
  statusBreakdown: { status: OrderStatus; count: number }[];
  trend: { date: string; label: string; created: number; delivered: number }[];
  recent: ReturnType<typeof getOrders>;
}

export function getDashboard(): Dashboard {
  const data = db();
  const orders = data.orders;
  const today0 = startOfToday().getTime();

  const deliveredAll = orders.filter((o) => o.status === "delivered");
  const failedAll = orders.filter((o) => o.status === "failed");
  const successRate =
    deliveredAll.length + failedAll.length === 0
      ? 100
      : Math.round((deliveredAll.length / (deliveredAll.length + failedAll.length)) * 100);

  const codOnRoad = orders
    .filter(
      (o) =>
        o.payment_method === "cod" &&
        !o.cod_collected &&
        ["assigned", "picked_up", "in_transit"].includes(o.status),
    )
    .reduce((s, o) => s + o.cod_amount, 0);

  const codToRemit = data.remittances
    .filter((r) => r.status !== "remitted")
    .reduce((s, r) => s + (r.amount_expected - r.amount_remitted), 0);

  const in30 = Date.now() + 30 * DAY;
  const docAlerts = data.vehicles.filter((v) => {
    const reg = v.registration_expiry ? +new Date(v.registration_expiry) : Infinity;
    const ins = v.insurance_expiry ? +new Date(v.insurance_expiry) : Infinity;
    return reg < in30 || ins < in30;
  }).length;

  // status donut
  const statuses: OrderStatus[] = [
    "pending", "assigned", "picked_up", "in_transit", "delivered", "failed", "cancelled",
  ];
  const statusBreakdown = statuses.map((status) => ({
    status,
    count: orders.filter((o) => o.status === status).length,
  }));

  // 7-day trend
  const trend = Array.from({ length: 7 }).map((_, i) => {
    const dayStart = today0 - (6 - i) * DAY;
    const dayEnd = dayStart + DAY;
    const created = orders.filter((o) => {
      const t = +new Date(o.created_at);
      return t >= dayStart && t < dayEnd;
    }).length;
    const delivered = orders.filter((o) => {
      const t = o.delivered_at ? +new Date(o.delivered_at) : 0;
      return t >= dayStart && t < dayEnd;
    }).length;
    return {
      date: new Date(dayStart).toISOString().slice(0, 10),
      label: new Date(dayStart).toLocaleDateString("en-PH", { weekday: "short" }),
      created,
      delivered,
    };
  });

  return {
    kpis: {
      ordersToday: orders.filter((o) => +new Date(o.created_at) >= today0).length,
      deliveredToday: orders.filter((o) => o.delivered_at && +new Date(o.delivered_at) >= today0).length,
      activeDeliveries: orders.filter((o) => ["assigned", "picked_up", "in_transit"].includes(o.status)).length,
      pendingBookings: orders.filter((o) => o.status === "pending").length,
      successRate,
      revenueMonth: deliveredAll.filter((o) => sameMonth(o.delivered_at ?? o.created_at)).reduce((s, o) => s + o.shipping_fee, 0),
      codOnRoad,
      codToRemit,
      availableDrivers: data.drivers.filter((d) => d.status === "available").length,
      totalDrivers: data.drivers.length,
      fleetActive: data.vehicles.filter((v) => v.status === "active").length,
      fleetTotal: data.vehicles.length,
      docAlerts,
    },
    statusBreakdown,
    trend,
    recent: getOrders().slice(0, 8),
  };
}

// ---------------------------------------------------------------------------
// Reports
// ---------------------------------------------------------------------------
export interface ReportData {
  revenueByService: { label: string; value: number }[];
  expenseByCategory: { category: ExpenseCategory; value: number }[];
  topClients: { name: string; orders: number; revenue: number }[];
  topRoutes: { lane: string; orders: number }[];
  driverPerformance: {
    id: string;
    name: string;
    delivered: number;
    failed: number;
    onTime: number;
    rating: number;
    codCollected: number;
  }[];
  totals: { revenue: number; expenses: number; profit: number; deliveries: number };
}

export function getReports(): ReportData {
  const data = db();
  const delivered = data.orders.filter((o) => o.status === "delivered");

  const revenueByService = (["same_day", "next_day", "standard"] as const).map((st) => ({
    label: st === "same_day" ? "Same-day" : st === "next_day" ? "Next-day" : "Standard",
    value: delivered.filter((o) => o.service_type === st).reduce((s, o) => s + o.shipping_fee, 0),
  }));

  const cats: ExpenseCategory[] = ["fuel", "salary", "maintenance", "toll", "parking", "other"];
  const expenseByCategory = cats
    .map((category) => ({
      category,
      value: data.expenses.filter((e) => e.category === category).reduce((s, e) => s + e.amount, 0),
    }))
    .filter((c) => c.value > 0)
    .sort((a, b) => b.value - a.value);

  const topClients = data.customers
    .map((c) => {
      const orders = data.orders.filter((o) => o.customer_id === c.id);
      return {
        name: c.name,
        orders: orders.length,
        revenue: orders.reduce((s, o) => s + o.shipping_fee, 0),
      };
    })
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 6);

  const laneMap = new Map<string, number>();
  for (const o of data.orders) {
    const from = o.sender_address.split("—")[0].split(",").pop()?.trim() || o.sender_address.split(",")[0];
    const to = o.recipient_address.split(",").slice(-1)[0].trim();
    const lane = `${from} → ${to}`;
    laneMap.set(lane, (laneMap.get(lane) ?? 0) + 1);
  }
  const topRoutes = [...laneMap.entries()]
    .map(([lane, orders]) => ({ lane, orders }))
    .sort((a, b) => b.orders - a.orders)
    .slice(0, 6);

  const driverPerformance = data.drivers
    .map((d) => {
      const mine = data.orders.filter((o) => o.driver_id === d.id);
      const del = mine.filter((o) => o.status === "delivered");
      const fail = mine.filter((o) => o.status === "failed");
      return {
        id: d.id,
        name: d.full_name,
        delivered: del.length,
        failed: fail.length,
        onTime: del.length === 0 ? 100 : Math.round((del.length / (del.length + fail.length || 1)) * 100),
        rating: d.rating,
        codCollected: mine.filter((o) => o.cod_collected).reduce((s, o) => s + o.cod_amount, 0),
      };
    })
    .sort((a, b) => b.delivered - a.delivered);

  const revenue = delivered.reduce((s, o) => s + o.shipping_fee, 0);
  const expenses = data.expenses.reduce((s, e) => s + e.amount, 0);

  return {
    revenueByService,
    expenseByCategory,
    topClients,
    topRoutes,
    driverPerformance,
    totals: { revenue, expenses, profit: revenue - expenses, deliveries: delivered.length },
  };
}
