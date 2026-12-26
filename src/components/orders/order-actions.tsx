"use client";

import * as React from "react";
import {
  Sparkles, Truck, PackageCheck, MapPin, CircleCheck, CircleX, Loader2, Eraser, Camera,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "@/components/ui/label";
import {
  autoAssignAction, assignAction, updateStatusAction, podAction,
} from "@/app/actions";
import { peso } from "@/lib/format";
import type { OrderStatus } from "@/lib/types";

interface MiniDriver { id: string; full_name: string; status: string }
interface MiniVehicle { id: string; plate_no: string; type: string; capacity_kg: number | null; status: string }

export function OrderActions({
  orderId,
  status,
  paymentMethod,
  codAmount,
  recipientName,
  drivers,
  vehicles,
}: {
  orderId: string;
  status: OrderStatus;
  paymentMethod: string;
  codAmount: number;
  recipientName: string;
  drivers: MiniDriver[];
  vehicles: MiniVehicle[];
}) {
  const [pending, start] = React.useTransition();
  const [mode, setMode] = React.useState<"idle" | "assign" | "deliver" | "fail">("idle");

  const run = (fn: () => Promise<unknown>) => start(() => { fn().then(() => setMode("idle")); });

  if (status === "delivered" || status === "cancelled") {
    return (
      <div className="rounded-lg bg-muted/50 px-4 py-3 text-sm text-muted-foreground">
        {status === "delivered" ? "✅ This shipment is complete." : "This order has been cancelled."}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Primary status progression */}
      {(status === "pending" || status === "failed") && (
        <div className="space-y-2">
          <AutoAssign orderId={orderId} pending={pending} run={run} />
          <Button variant="outline" className="w-full" onClick={() => setMode(mode === "assign" ? "idle" : "assign")}>
            <Truck /> Assign manually
          </Button>
          {mode === "assign" && (
            <AssignForm orderId={orderId} drivers={drivers} vehicles={vehicles} pending={pending} run={run} />
          )}
        </div>
      )}

      {status === "assigned" && (
        <Button className="w-full" disabled={pending} onClick={() => run(() => updateStatusAction(orderId, "picked_up", "Picked up from sender"))}>
          {pending ? <Loader2 className="animate-spin" /> : <PackageCheck />} Mark as picked up
        </Button>
      )}

      {status === "picked_up" && (
        <Button className="w-full" disabled={pending} onClick={() => run(() => updateStatusAction(orderId, "in_transit", "Out for delivery"))}>
          {pending ? <Loader2 className="animate-spin" /> : <Truck />} Mark as in transit
        </Button>
      )}

      {(status === "in_transit" || status === "picked_up") && (
        <>
          <Button variant="accent" className="w-full" onClick={() => setMode(mode === "deliver" ? "idle" : "deliver")}>
            <CircleCheck /> Deliver + capture proof
          </Button>
          {mode === "deliver" && (
            <PodForm orderId={orderId} recipientName={recipientName} codAmount={codAmount} paymentMethod={paymentMethod} pending={pending} run={run} />
          )}
        </>
      )}

      {status !== "pending" && status !== "failed" && (
        <Button variant="ghost" className="w-full text-danger hover:bg-danger/10" onClick={() => setMode(mode === "fail" ? "idle" : "fail")}>
          <CircleX /> Mark as failed
        </Button>
      )}
      {mode === "fail" && <FailForm orderId={orderId} pending={pending} run={run} />}
    </div>
  );
}

function AutoAssign({ orderId, pending, run }: { orderId: string; pending: boolean; run: (fn: () => Promise<unknown>) => void }) {
  return (
    <Button className="w-full" disabled={pending} onClick={() => run(() => autoAssignAction(orderId))}>
      {pending ? <Loader2 className="animate-spin" /> : <Sparkles />} Auto-assign (nearest driver)
    </Button>
  );
}

function AssignForm({ orderId, drivers, vehicles, pending, run }: {
  orderId: string; drivers: MiniDriver[]; vehicles: MiniVehicle[]; pending: boolean; run: (fn: () => Promise<unknown>) => void;
}) {
  const [driverId, setDriverId] = React.useState(drivers[0]?.id ?? "");
  const [vehicleId, setVehicleId] = React.useState("");
  return (
    <div className="space-y-2 rounded-lg border border-border bg-muted/30 p-3">
      <Field label="Driver">
        <Select value={driverId} onChange={(e) => setDriverId(e.target.value)}>
          {drivers.map((d) => (
            <option key={d.id} value={d.id}>{d.full_name} — {d.status}</option>
          ))}
        </Select>
      </Field>
      <Field label="Vehicle">
        <Select value={vehicleId} onChange={(e) => setVehicleId(e.target.value)}>
          <option value="">— Select —</option>
          {vehicles.filter((v) => v.status === "active").map((v) => (
            <option key={v.id} value={v.id}>{v.plate_no} ({v.type})</option>
          ))}
        </Select>
      </Field>
      <Button className="w-full" disabled={pending || !driverId} onClick={() => run(() => assignAction(orderId, driverId, vehicleId || undefined))}>
        {pending ? <Loader2 className="animate-spin" /> : <Truck />} Assign
      </Button>
    </div>
  );
}

function FailForm({ orderId, pending, run }: { orderId: string; pending: boolean; run: (fn: () => Promise<unknown>) => void }) {
  const [reason, setReason] = React.useState("");
  return (
    <div className="space-y-2 rounded-lg border border-danger/30 bg-danger/5 p-3">
      <Field label="Reason for failed delivery" required>
        <Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. No one home, unreachable, refused" />
      </Field>
      <Button variant="danger" className="w-full" disabled={pending || !reason} onClick={() => run(() => updateStatusAction(orderId, "failed", reason))}>
        {pending ? <Loader2 className="animate-spin" /> : <CircleX />} Confirm failed
      </Button>
    </div>
  );
}

function PodForm({ orderId, recipientName, codAmount, paymentMethod, pending, run }: {
  orderId: string; recipientName: string; codAmount: number; paymentMethod: string; pending: boolean; run: (fn: () => Promise<unknown>) => void;
}) {
  const [receivedBy, setReceivedBy] = React.useState(recipientName);
  const [notes, setNotes] = React.useState("");
  const [photo, setPhoto] = React.useState<string | null>(null);
  const sigRef = React.useRef<{ toDataURL: () => string | null }>(null);

  const submit = () => {
    const signature = sigRef.current?.toDataURL() ?? null;
    run(() => podAction(orderId, {
      received_by: receivedBy || recipientName,
      notes,
      signature_url: signature,
      photo_url: photo,
    }));
  };

  return (
    <div className="space-y-3 rounded-lg border border-accent/30 bg-accent/5 p-3">
      {paymentMethod === "cod" && codAmount > 0 && (
        <div className="rounded-lg bg-warning/10 px-3 py-2 text-sm font-medium text-warning">
          💵 Collect: {peso(codAmount)} (COD)
        </div>
      )}
      <Field label="Received by" required>
        <Input value={receivedBy} onChange={(e) => setReceivedBy(e.target.value)} placeholder="Name of the person who received it" />
      </Field>
      <Field label="E-signature" hint="Sign on the screen with a finger or mouse">
        <SignaturePad ref={sigRef} />
      </Field>
      <Field label="Proof photo (optional)">
        <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-border bg-card px-3 py-2 text-sm text-muted-foreground hover:bg-muted">
          <Camera className="size-4" />
          {photo ? "Photo attached ✓" : "Attach a photo"}
          <input
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = () => setPhoto(reader.result as string);
              reader.readAsDataURL(file);
            }}
          />
        </label>
        {photo && <img src={photo} alt="proof" className="mt-2 h-24 rounded-lg object-cover" />}
      </Field>
      <Field label="Notes (optional)">
        <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. Left with the guard" />
      </Field>
      <Button variant="accent" className="w-full" disabled={pending || !receivedBy} onClick={submit}>
        {pending ? <Loader2 className="animate-spin" /> : <MapPin />} Confirm delivery
      </Button>
    </div>
  );
}

const SignaturePad = React.forwardRef<{ toDataURL: () => string | null }, object>(function SignaturePad(_props, ref) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const drawing = React.useRef(false);
  const [hasInk, setHasInk] = React.useState(false);

  React.useImperativeHandle(ref, () => ({
    toDataURL: () => (hasInk ? canvasRef.current?.toDataURL("image/png") ?? null : null),
  }));

  const pos = (e: React.PointerEvent) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };
  const down = (e: React.PointerEvent) => {
    drawing.current = true;
    const ctx = canvasRef.current!.getContext("2d")!;
    const { x, y } = pos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };
  const move = (e: React.PointerEvent) => {
    if (!drawing.current) return;
    const ctx = canvasRef.current!.getContext("2d")!;
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#0f172a";
    const { x, y } = pos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    setHasInk(true);
  };
  const up = () => { drawing.current = false; };
  const clear = () => {
    const c = canvasRef.current!;
    c.getContext("2d")!.clearRect(0, 0, c.width, c.height);
    setHasInk(false);
  };

  return (
    <div className="relative">
      <canvas
        ref={canvasRef}
        width={420}
        height={130}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerLeave={up}
        className="h-[130px] w-full touch-none rounded-lg border border-input bg-white"
      />
      <button
        type="button"
        onClick={clear}
        className="absolute right-2 top-2 inline-flex items-center gap-1 rounded bg-muted px-2 py-1 text-xs text-muted-foreground hover:bg-border"
      >
        <Eraser className="size-3" /> Clear
      </button>
    </div>
  );
});
