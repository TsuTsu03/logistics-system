"use client";

import * as React from "react";
import { Loader2, Banknote, ChevronDown } from "lucide-react";
import { remitAction } from "@/app/actions";
import { peso, fmtDate } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Field } from "@/components/ui/label";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { RemittanceStatusBadge } from "@/components/ui/status-badge";
import type { PaymentMethod, RemittanceStatus } from "@/lib/types";

export interface RemitRow {
  id: string;
  driverName: string;
  period_start: string;
  period_end: string;
  amount_expected: number;
  amount_remitted: number;
  status: RemittanceStatus;
  reference_no: string | null;
}

export function RemitTable({ rows }: { rows: RemitRow[] }) {
  const [openId, setOpenId] = React.useState<string | null>(null);
  return (
    <Table>
      <THead>
        <TR className="hover:bg-transparent">
          <TH>Driver / Rider</TH>
          <TH>Period</TH>
          <TH className="text-right">Expected</TH>
          <TH className="text-right">Remitted</TH>
          <TH className="text-right">Balance</TH>
          <TH>Status</TH>
          <TH className="text-right">Action</TH>
        </TR>
      </THead>
      <TBody>
        {rows.map((r) => {
          const balance = r.amount_expected - r.amount_remitted;
          const open = openId === r.id;
          return (
            <React.Fragment key={r.id}>
              <TR>
                <TD className="font-medium">{r.driverName}</TD>
                <TD className="text-xs text-muted-foreground">{fmtDate(r.period_start)} – {fmtDate(r.period_end)}</TD>
                <TD className="text-right tabular-nums">{peso(r.amount_expected)}</TD>
                <TD className="text-right tabular-nums">{peso(r.amount_remitted)}</TD>
                <TD className="text-right font-semibold tabular-nums">{peso(balance)}</TD>
                <TD><RemittanceStatusBadge status={r.status} /></TD>
                <TD className="text-right">
                  {r.status !== "remitted" ? (
                    <Button size="sm" variant="outline" onClick={() => setOpenId(open ? null : r.id)}>
                      <Banknote /> Remit <ChevronDown className={open ? "rotate-180 transition-transform" : "transition-transform"} />
                    </Button>
                  ) : (
                    <span className="text-xs text-muted-foreground">{r.reference_no}</span>
                  )}
                </TD>
              </TR>
              {open && (
                <TR className="hover:bg-transparent">
                  <TD colSpan={7} className="bg-muted/30">
                    <RemitForm id={r.id} balance={balance} onDone={() => setOpenId(null)} />
                  </TD>
                </TR>
              )}
            </React.Fragment>
          );
        })}
      </TBody>
    </Table>
  );
}

function RemitForm({ id, balance, onDone }: { id: string; balance: number; onDone: () => void }) {
  const [pending, start] = React.useTransition();
  const [amount, setAmount] = React.useState(balance);
  const [method, setMethod] = React.useState<PaymentMethod>("gcash");
  const [ref, setRef] = React.useState("");
  return (
    <div className="grid items-end gap-3 sm:grid-cols-4">
      <Field label="Amount">
        <Input type="number" value={amount} min={0} max={balance} onChange={(e) => setAmount(Number(e.target.value))} />
      </Field>
      <Field label="Method">
        <Select value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)}>
          <option value="gcash">GCash</option>
          <option value="maya">Maya</option>
          <option value="bank">Bank transfer</option>
          <option value="cod">Cash</option>
        </Select>
      </Field>
      <Field label="Reference no.">
        <Input value={ref} onChange={(e) => setRef(e.target.value)} placeholder="e.g. REF123456" />
      </Field>
      <Button
        disabled={pending || amount <= 0}
        onClick={() => start(async () => { await remitAction(id, amount, method, ref || "—"); onDone(); })}
      >
        {pending ? <Loader2 className="animate-spin" /> : <Banknote />} Record
      </Button>
    </div>
  );
}
