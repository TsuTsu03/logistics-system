import { beforeEach, describe, expect, it } from "vitest";
import { addPod, assignOrder, autoAssign, createOrder, getOrder, getRemittances, getRoutes, optimizeRoute, remit, resetDemoData, setStatus } from "./data";
import { applyRemittance, canMove, pathKm, planRoute } from "./rules";
import type { OrderStatus } from "./types";

const at = (lat: number, lng: number) => ({ location: { lat, lng } });
const statuses: OrderStatus[] = ["pending", "assigned", "picked_up", "in_transit", "delivered", "failed", "cancelled"];

/** Every possible order, to compare a plan with the true shortest run. */
const permutations = <T,>(items: T[]): T[][] =>
  items.length < 2 ? [items] : items.flatMap((item, i) => permutations([...items.slice(0, i), ...items.slice(i + 1)]).map((rest) => [item, ...rest]));

const newOrder = () => createOrder({
  sender_name: "Ana", sender_address: "Makati", recipient_name: "Ben", recipient_address: "Pasig",
  service_type: "standard", payment_method: "cod", cod_amount: 500, shipping_fee: 75,
}).id;

beforeEach(() => resetDemoData());

describe("shipment status", () => {
  it("never leaves delivered or cancelled", () => {
    for (const to of statuses) expect(canMove("delivered", to) || canMove("cancelled", to)).toBe(false);
  });

  it("follows one shipment to delivery and collects its cash once", () => {
    const id = newOrder();
    expect(autoAssign(id)?.status).toBe("assigned");
    expect(setStatus(id, "in_transit")).toBeNull();
    expect(setStatus(id, "picked_up")?.status).toBe("picked_up");
    addPod(id, { received_by: "Ben" });
    expect(getOrder(id)).toMatchObject({ status: "delivered", cod_collected: true });
    expect(getOrder(id)!.events.map((event) => event.status)).toEqual(["pending", "assigned", "picked_up", "delivered"]);
    expect(setStatus(id, "pending")).toBeNull();
    expect(autoAssign(id)).toBeNull();
  });

  it("refuses proof of delivery before pickup", () => {
    const id = newOrder();
    autoAssign(id);
    expect(addPod(id, { received_by: "Ben" })).toBeNull();
    expect(getOrder(id)).toMatchObject({ status: "assigned", cod_collected: false, pod: null });
  });

  it("frees the driver after a failed attempt and allows another", () => {
    const id = newOrder();
    const driver = autoAssign(id)!.driver!;
    setStatus(id, "failed", "No one home");
    expect(assignOrder(id, driver.id)?.status).toBe("assigned");
  });
});

describe("route planning", () => {
  const start = { lat: 14.55, lng: 121.02 };

  it("keeps every stop and never makes the run longer", () => {
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let run = 0; run < 100; run++) {
      const stops = Array.from({ length: 8 }, () => at(14.4 + random() * 0.3, 120.95 + random() * 0.2));
      const plan = planRoute(start, stops);
      expect(new Set(plan)).toEqual(new Set(stops));
      expect(pathKm(start, plan)).toBeLessThanOrEqual(pathKm(start, stops) + 1e-9);
    }
  });

  it("beats going to the nearest stop when that doubles back", () => {
    // Nearest-first goes east, then has to cross back past the start.
    const line = [at(0, 1), at(0, -1.1), at(0, -3), at(0, 4)];
    const best = Math.min(...permutations(line).map((order) => pathKm({ lat: 0, lng: 0 }, order)));
    expect(pathKm({ lat: 0, lng: 0 }, planRoute({ lat: 0, lng: 0 }, line))).toBeCloseTo(best, 6);
  });

  it("numbers the stops of a real demo route in driving order", () => {
    const route = getRoutes()[0];
    const result = optimizeRoute(route.id)!;
    expect(result.after).toBeLessThanOrEqual(result.before);
    const sequence = getRoutes().find((item) => item.id === route.id)!.stops.map((stop) => stop.sequence).sort((a, b) => a - b);
    expect(sequence).toEqual(sequence.map((_, i) => i + 1));
  });
});

describe("cash remittance", () => {
  it("stays open until the full amount is in", () => {
    expect(applyRemittance(1000, 0, 400)).toEqual({ total: 400, status: "partial" });
    expect(applyRemittance(1000, 400, 600)).toEqual({ total: 1000, status: "remitted" });
  });

  it("refuses zero, negative and unreadable amounts", () => {
    for (const amount of [0, -50, NaN, Infinity]) expect(applyRemittance(1000, 400, amount)).toBeNull();
    const open = getRemittances().find((item) => item.status !== "remitted")!;
    expect(remit(open.id, -100, "gcash", "x")).toBeNull();
  });
});
