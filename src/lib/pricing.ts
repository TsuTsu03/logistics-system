import type { ServiceType } from "./types";

/**
 * Simple, transparent shipping quote — base rate + weight surcharge,
 * scaled by service level. Tweakable per-org later via settings.
 */
const BASE: Record<ServiceType, number> = {
  same_day: 160,
  next_day: 110,
  standard: 75,
};
const PER_KG_OVER_3: Record<ServiceType, number> = {
  same_day: 22,
  next_day: 16,
  standard: 12,
};

export function quoteShippingFee(service: ServiceType, weightKg: number): number {
  const base = BASE[service];
  const overweight = Math.max(0, Math.ceil(weightKg - 3));
  return base + overweight * PER_KG_OVER_3[service];
}

export const SERVICE_ETA_LABEL: Record<ServiceType, string> = {
  same_day: "Same-day (4–8 hours)",
  next_day: "Next-day delivery",
  standard: "Standard (2–4 days)",
};
