import type { LatLng, OrderStatus } from "./types";
import { distanceKm } from "./utils";

/** Where a shipment may go next. Anything not listed is refused. */
const NEXT: Record<OrderStatus, OrderStatus[]> = {
  pending: ["assigned", "cancelled"],
  assigned: ["picked_up", "failed", "cancelled"],
  picked_up: ["in_transit", "delivered", "failed"],
  in_transit: ["delivered", "failed"],
  failed: ["assigned", "cancelled"],
  delivered: [],
  cancelled: [],
};

export const canMove = (from: OrderStatus, to: OrderStatus) => NEXT[from].includes(to);

export function pathKm(start: LatLng, stops: { location: LatLng }[]): number {
  let from = start;
  let total = 0;
  for (const stop of stops) {
    total += distanceKm(from, stop.location);
    from = stop.location;
  }
  return total;
}

/**
 * Orders stops by the nearest next one, then uncrosses the path: it reverses
 * any stretch that makes the whole run shorter (2-opt).
 * shortcut: recomputes the full path per swap, fine for the few dozen stops of one driver.
 */
export function planRoute<T extends { location: LatLng }>(start: LatLng, stops: T[]): T[] {
  const left = [...stops];
  let route: T[] = [];
  let from = start;
  while (left.length) {
    let best = 0;
    left.forEach((stop, i) => {
      if (distanceKm(from, stop.location) < distanceKm(from, left[best].location)) best = i;
    });
    const [next] = left.splice(best, 1);
    route.push(next);
    from = next.location;
  }

  let shorter = true;
  while (shorter) {
    shorter = false;
    for (let i = 0; i < route.length - 1; i++) {
      for (let j = i + 1; j < route.length; j++) {
        const candidate = [...route.slice(0, i), ...route.slice(i, j + 1).reverse(), ...route.slice(j + 1)];
        if (pathKm(start, candidate) < pathKm(start, route) - 1e-9) {
          route = candidate;
          shorter = true;
        }
      }
    }
  }
  return route;
}

/** Cash still owed after a remittance, or null when the amount makes no sense. */
export function applyRemittance(expected: number, remitted: number, amount: number) {
  if (!Number.isFinite(amount) || amount <= 0) return null;
  const total = Math.min(expected, remitted + amount);
  return { total, status: total >= expected ? ("remitted" as const) : ("partial" as const) };
}
