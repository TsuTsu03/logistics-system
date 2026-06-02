import Link from "next/link";
import { ReceiptText, FileWarning, CheckCircle2, CircleDollarSign } from "lucide-react";
import { getInvoices } from "@/lib/data";
import { peso, fmtDate } from "@/lib/format";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardContent } from "@/components/ui/card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { InvoiceStatusBadge } from "@/components/ui/status-badge";

export default function InvoicesPage() {
  const invoices = getInvoices();
  const total = invoices.reduce((s, i) => s + i.total, 0);
  const paid = invoices.filter((i) => i.status === "paid").reduce((s, i) => s + i.total, 0);
  const outstanding = invoices.filter((i) => i.status !== "paid" && i.status !== "draft").reduce((s, i) => s + i.total, 0);
  const overdue = invoices.filter((i) => i.status === "overdue").reduce((s, i) => s + i.total, 0);

  return (
    <div className="space-y-6">
      <PageHeader title="Invoicing" description="Auto-generated invoices, statement of account, at outstanding balances per client." />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total billed" value={peso(total, { decimals: false })} icon={ReceiptText} tone="primary" />
        <StatCard label="Bayad na" value={peso(paid, { decimals: false })} icon={CheckCircle2} tone="success" />
        <StatCard label="Outstanding" value={peso(outstanding, { decimals: false })} icon={CircleDollarSign} tone="warning" />
        <StatCard label="Overdue" value={peso(overdue, { decimals: false })} icon={FileWarning} tone="danger" />
      </div>

      <Card>
        <CardContent className="px-0">
          <Table>
            <THead>
              <TR className="hover:bg-transparent">
                <TH>Invoice #</TH>
                <TH>Customer</TH>
                <TH>Issued</TH>
                <TH>Due</TH>
                <TH className="text-right">Amount</TH>
                <TH>Status</TH>
              </TR>
            </THead>
            <TBody>
              {invoices.map((inv) => (
                <TR key={inv.id}>
                  <TD>
                    <Link href={`/invoices/${inv.id}`} className="font-mono text-xs font-medium text-primary hover:underline">{inv.invoice_no}</Link>
                  </TD>
                  <TD className="font-medium">{inv.customer.name}</TD>
                  <TD className="text-xs text-muted-foreground">{fmtDate(inv.issued_at)}</TD>
                  <TD className="text-xs text-muted-foreground">{fmtDate(inv.due_at)}</TD>
                  <TD className="text-right font-semibold tabular-nums">{peso(inv.total)}</TD>
                  <TD><InvoiceStatusBadge status={inv.status} /></TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
