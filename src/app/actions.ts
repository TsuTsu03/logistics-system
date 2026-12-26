"use server";

import { revalidatePath } from "next/cache";
import {
  createOrder,
  autoAssign,
  assignOrder,
  setStatus,
  addPod,
  remit,
  optimizeRoute,
  resetDemoData,
  type CreateOrderInput,
} from "@/lib/data";
import { PAYMENT_METHOD, SERVICE_TYPE } from "@/lib/constants";
import { quoteShippingFee } from "@/lib/pricing";
import type { OrderStatus, PaymentMethod, ServiceType } from "@/lib/types";

function refresh() {
  revalidatePath("/", "layout");
}

export async function resetDemoAction() {
  resetDemoData();
  refresh();
}

export interface BookingResult {
  ok: boolean;
  trackingCode?: string;
  orderId?: string;
  error?: string;
}

/** Public + internal booking submit. Returns the tracking code. */
export async function createBookingAction(
  _prev: BookingResult | null,
  formData: FormData,
): Promise<BookingResult> {
  const get = (k: string) => (formData.get(k) as string | null)?.trim() || "";
  const sender_name = get("sender_name");
  const recipient_name = get("recipient_name");
  const recipient_address = get("recipient_address");
  if (!sender_name || !recipient_name || !recipient_address) {
    return { ok: false, error: "Please provide the sender, recipient, and delivery address." };
  }

  const service_type = (get("service_type") || "standard") as ServiceType;
  const payment_method = (get("payment_method") || "cod") as PaymentMethod;
  if (!(service_type in SERVICE_TYPE) || !(payment_method in PAYMENT_METHOD)) {
    return { ok: false, error: "Please choose a service and a payment method." };
  }
  const weight_kg = Math.max(0, Number(formData.get("weight_kg"))) || undefined;
  const quotedFee = quoteShippingFee(service_type, weight_kg ?? 1);

  const input: CreateOrderInput = {
    customer_id: get("customer_id") || null,
    sender_name,
    sender_phone: get("sender_phone"),
    sender_address: get("sender_address"),
    recipient_name,
    recipient_phone: get("recipient_phone"),
    recipient_address,
    package_desc: get("package_desc"),
    weight_kg,
    declared_value: Number(formData.get("declared_value")) || undefined,
    service_type,
    payment_method,
    cod_amount: payment_method === "cod" ? Math.max(0, Number(formData.get("cod_amount")) || 0) : 0,
    // The booking form is public, so the price is always quoted here.
    shipping_fee: quotedFee,
    notes: get("notes"),
  };

  const order = createOrder(input);
  refresh();
  return { ok: true, trackingCode: order.tracking_code, orderId: order.id };
}

export async function autoAssignAction(orderId: string) {
  autoAssign(orderId);
  refresh();
}

export async function assignAction(orderId: string, driverId: string, vehicleId?: string) {
  assignOrder(orderId, driverId, vehicleId);
  refresh();
}

export async function updateStatusAction(orderId: string, status: OrderStatus, note?: string) {
  // Delivery needs proof, so it only happens through podAction.
  if (status !== "delivered") setStatus(orderId, status, note);
  refresh();
}

export async function podAction(
  orderId: string,
  input: { signature_url?: string | null; photo_url?: string | null; received_by: string; notes?: string },
) {
  addPod(orderId, input);
  refresh();
}

export async function remitAction(
  remId: string,
  amount: number,
  method: PaymentMethod,
  ref: string,
) {
  remit(remId, amount, method, ref);
  refresh();
}

export async function optimizeRouteAction(routeId: string) {
  const result = optimizeRoute(routeId);
  refresh();
  return result;
}
