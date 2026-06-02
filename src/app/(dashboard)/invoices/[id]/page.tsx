import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Truck } from "lucide-react";
import { getInvoice, getOrg } from "@/lib/data";
import { peso, fmtDate } from "@/lib/format";
import { ORG_TAGLINE } from "@/lib/constants";
import { Card, CardContent } from "@/components/ui/card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { InvoiceStatusBadge } from "@/components/ui/status-badge";
import { PrintButton } from "@/components/ui/print-button";

export default async function InvoiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const inv = getInvoice(id);
  if (!inv) notFound();
  const org = getOrg();

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center justify-between print:hidden">
        <Link href="/invoices" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" /> Back
        </Link>
        <PrintButton />
      </div>

      <Card>
        <CardContent className="space-y-6 p-8">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2.5">
              <span className="flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground"><Truck className="size-5" /></span>
              <div>
                <p className="font-bold">{org.name}</p>
                <p className="text-xs text-muted-foreground">{ORG_TAGLINE}</p>
              </div>
            </div>
            <div className="text-right">
              <h1 className="text-xl font-bold">INVOICE</h1>
              <p className="font-mono text-sm text-muted-foreground">{inv.invoice_no}</p>
              <div className="mt-1 flex justify-end"><InvoiceStatusBadge status={inv.status} /></div>
            </div>
          </div>

          {/* Bill to / dates */}
          <div className="grid grid-cols-2 gap-4 border-y border-border py-4 text-sm">
            <div>
              <p className="mb-1 text-xs font-semibold uppercase text-muted-foreground">Bill to</p>
              <p className="font-medium">{inv.customer.name}</p>
              {inv.customer.address && <p className="text-muted-foreground">{inv.customer.address}</p>}
              {inv.customer.phone && <p className="text-muted-foreground">{inv.customer.phone}</p>}
            </div>
            <div className="text-right">
              <p><span className="text-muted-foreground">Issued: </span>{fmtDate(inv.issued_at)}</p>
              <p><span className="text-muted-foreground">Due: </span>{fmtDate(inv.due_at)}</p>
              {inv.paid_at && <p className="text-success">Paid: {fmtDate(inv.paid_at)}</p>}
            </div>
          </div>

          {/* Items */}
          <Table>
            <THead>
              <TR className="hover:bg-transparent">
                <TH>Description</TH>
                <TH className="text-right">Qty</TH>
                <TH className="text-right">Unit</TH>
                <TH className="text-right">Amount</TH>
              </TR>
            </THead>
            <TBody>
              {inv.items.map((it) => (
                <TR key={it.id}>
                  <TD>{it.description}</TD>
                  <TD className="text-right tabular-nums">{it.qty}</TD>
                  <TD className="text-right tabular-nums">{peso(it.unit_price)}</TD>
                  <TD className="text-right tabular-nums">{peso(it.amount)}</TD>
                </TR>
              ))}
            </TBody>
          </Table>

          {/* Totals */}
          <div className="ml-auto w-full max-w-xs space-y-1.5 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span className="tabular-nums">{peso(inv.subtotal)}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">VAT (12%)</span><span className="tabular-nums">{peso(inv.tax)}</span></div>
            <div className="flex justify-between border-t border-border pt-1.5 text-base font-bold"><span>Total</span><span className="tabular-nums">{peso(inv.total)}</span></div>
          </div>

          <p className="border-t border-border pt-4 text-center text-xs text-muted-foreground">
            Thank you for trusting {org.name}! • {ORG_TAGLINE}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
