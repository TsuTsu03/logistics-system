"use client";

import * as React from "react";
import Link from "next/link";
import { useActionState } from "react";
import { CheckCircle2, Copy, PackageCheck, Loader2 } from "lucide-react";
import { createBookingAction, type BookingResult } from "@/app/actions";
import { quoteShippingFee, SERVICE_ETA_LABEL } from "@/lib/pricing";
import { peso } from "@/lib/format";
import { Field } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { ServiceType } from "@/lib/types";

export function BookingForm({ mode = "internal" }: { mode?: "internal" | "public" }) {
  const [state, formAction, pending] = useActionState<BookingResult | null, FormData>(
    createBookingAction,
    null,
  );
  const [service, setService] = React.useState<ServiceType>("standard");
  const [weight, setWeight] = React.useState(1);
  const [payment, setPayment] = React.useState("cod");
  const fee = quoteShippingFee(service, weight || 1);

  if (state?.ok && state.trackingCode) {
    return <Success code={state.trackingCode} orderId={state.orderId} mode={mode} />;
  }

  return (
    <form action={formAction} className="space-y-6">
      <input type="hidden" name="shipping_fee" value={fee} />

      <section className="grid gap-4 sm:grid-cols-2">
        <h3 className="sm:col-span-2 text-sm font-semibold text-muted-foreground">📦 Sender (Pickup)</h3>
        <Field label="Sender / business name" required>
          <Input name="sender_name" placeholder="e.g. Aling Nena Sari-Sari" required />
        </Field>
        <Field label="Sender mobile">
          <Input name="sender_phone" placeholder="09XX XXX XXXX" inputMode="tel" />
        </Field>
        <Field label="Pickup address" className="sm:col-span-2">
          <Input name="sender_address" placeholder="Unit/store, barangay, city" />
        </Field>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <h3 className="sm:col-span-2 text-sm font-semibold text-muted-foreground">🏠 Recipient (Delivery)</h3>
        <Field label="Recipient name" required>
          <Input name="recipient_name" placeholder="Receiver's full name" required />
        </Field>
        <Field label="Recipient mobile">
          <Input name="recipient_phone" placeholder="09XX XXX XXXX" inputMode="tel" />
        </Field>
        <Field label="Delivery address" className="sm:col-span-2" required>
          <Textarea name="recipient_address" placeholder="Complete address: house no., street, barangay, city" required />
        </Field>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <h3 className="sm:col-span-2 text-sm font-semibold text-muted-foreground">📋 Package & Service</h3>
        <Field label="Package description">
          <Input name="package_desc" placeholder="e.g. Apparel, gadget, documents" />
        </Field>
        <Field label="Weight (kg)">
          <Input
            name="weight_kg"
            type="number"
            step="0.1"
            min="0"
            value={weight}
            onChange={(e) => setWeight(Number(e.target.value))}
          />
        </Field>
        <Field label="Service type" hint={SERVICE_ETA_LABEL[service]}>
          <Select name="service_type" value={service} onChange={(e) => setService(e.target.value as ServiceType)}>
            <option value="standard">Standard</option>
            <option value="next_day">Next-day</option>
            <option value="same_day">Same-day</option>
          </Select>
        </Field>
        <Field label="Declared value (₱)" hint="For insurance & claims">
          <Input name="declared_value" type="number" min="0" placeholder="0" />
        </Field>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <h3 className="sm:col-span-2 text-sm font-semibold text-muted-foreground">💳 Payment</h3>
        <Field label="Payment method">
          <Select name="payment_method" value={payment} onChange={(e) => setPayment(e.target.value)}>
            <option value="cod">COD (Cash on Delivery)</option>
            <option value="gcash">GCash</option>
            <option value="maya">Maya</option>
            <option value="bank">Bank transfer</option>
            <option value="prepaid">Prepaid / Paid</option>
          </Select>
        </Field>
        {payment === "cod" && (
          <Field label="COD amount (to collect)" required>
            <Input name="cod_amount" type="number" min="0" placeholder="Amount to collect from recipient" />
          </Field>
        )}
        <Field label="Notes (optional)" className="sm:col-span-2">
          <Textarea name="notes" placeholder="Special instructions for the rider" />
        </Field>
      </section>

      {/* Fee summary */}
      <Card className="bg-muted/40">
        <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
          <div>
            <p className="text-xs text-muted-foreground">Estimated shipping fee</p>
            <p className="text-2xl font-bold text-primary">{peso(fee)}</p>
            <p className="text-xs text-muted-foreground">{SERVICE_ETA_LABEL[service]}</p>
          </div>
          <Button type="submit" size="lg" disabled={pending} className="min-w-44">
            {pending ? <Loader2 className="animate-spin" /> : <PackageCheck />}
            {pending ? "Booking…" : "Book shipment"}
          </Button>
        </CardContent>
      </Card>

      {state && !state.ok && state.error && (
        <p className="rounded-lg bg-danger/10 px-4 py-2 text-sm text-danger">{state.error}</p>
      )}
    </form>
  );
}

function Success({ code, orderId, mode }: { code: string; orderId?: string; mode: "internal" | "public" }) {
  const [copied, setCopied] = React.useState(false);
  return (
    <Card className="mx-auto max-w-lg border-success/30">
      <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
        <div className="flex size-14 items-center justify-center rounded-full bg-success/10 text-success">
          <CheckCircle2 className="size-8" />
        </div>
        <div>
          <h2 className="text-xl font-bold">Booking confirmed! 🎉</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Your booking has been submitted. Share the tracking code with the customer so they can monitor the shipment.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-dashed border-border bg-muted/50 px-4 py-3">
          <span className="font-mono text-lg font-bold tracking-wider">{code}</span>
          <Button
            variant="ghost"
            size="icon"
            title="Copy"
            onClick={() => {
              navigator.clipboard?.writeText(code);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }}
          >
            <Copy className="size-4" />
          </Button>
        </div>
        {copied && <p className="text-xs text-success">Copied!</p>}
        <div className="flex flex-wrap justify-center gap-2">
          <Link href={`/track/${code}`} target="_blank">
            <Button variant="outline">Open tracking page</Button>
          </Link>
          {mode === "internal" && orderId && (
            <Link href={`/orders/${orderId}`}>
              <Button>Go to order</Button>
            </Link>
          )}
          <Button variant="ghost" onClick={() => window.location.reload()}>
            Book another
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
