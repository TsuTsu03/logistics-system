import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Phone, Mail, MapPin, Plus, Package } from "lucide-react";
import { getCustomer } from "@/lib/data";
import { peso, fmtPhone, fromNow } from "@/lib/format";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { EmptyState } from "@/components/ui/empty-state";
import { OrderStatusBadge, PaymentBadge } from "@/components/ui/status-badge";

export default async function CustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = getCustomer(id);
  if (!data) notFound();
  const { customer, orders } = data;
  const totalBilled = orders.reduce((s, o) => s + o.shipping_fee, 0);

  return (
    <div className="space-y-6">
      <Link href="/customers" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Back to customers
      </Link>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{customer.name}</h1>
          <p className="text-sm text-muted-foreground">{customer.contact_person}</p>
        </div>
        <Link href="/bookings/new">
          <Button><Plus /> Rebook for this client</Button>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Total orders</p><p className="text-2xl font-bold">{orders.length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Lifetime billed</p><p className="text-2xl font-bold">{peso(totalBilled, { decimals: false })}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Last order</p><p className="text-2xl font-bold">{orders[0] ? fromNow(orders[0].created_at) : "—"}</p></CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Contact</CardTitle></CardHeader>
        <CardContent className="flex flex-wrap gap-x-8 gap-y-2 text-sm">
          {customer.phone && <span className="inline-flex items-center gap-1.5"><Phone className="size-4 text-muted-foreground" /> {fmtPhone(customer.phone)}</span>}
          {customer.email && <span className="inline-flex items-center gap-1.5"><Mail className="size-4 text-muted-foreground" /> {customer.email}</span>}
          {customer.address && <span className="inline-flex items-center gap-1.5"><MapPin className="size-4 text-muted-foreground" /> {customer.address}</span>}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Transaction history</CardTitle></CardHeader>
        <CardContent className="px-0">
          {orders.length === 0 ? (
            <EmptyState icon={Package} title="No transactions yet" className="mx-5" />
          ) : (
            <Table>
              <THead>
                <TR className="hover:bg-transparent">
                  <TH>Tracking</TH>
                  <TH>Recipient</TH>
                  <TH>Status</TH>
                  <TH>Payment</TH>
                  <TH className="text-right">Fee</TH>
                  <TH className="text-right">Date</TH>
                </TR>
              </THead>
              <TBody>
                {orders.map((o) => (
                  <TR key={o.id}>
                    <TD><Link href={`/orders/${o.id}`} className="font-mono text-xs text-primary hover:underline">{o.tracking_code}</Link></TD>
                    <TD className="text-sm">{o.recipient_name}</TD>
                    <TD><OrderStatusBadge status={o.status} /></TD>
                    <TD><PaymentBadge method={o.payment_method} /></TD>
                    <TD className="text-right tabular-nums">{peso(o.shipping_fee)}</TD>
                    <TD className="text-right text-xs text-muted-foreground">{fromNow(o.created_at)}</TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
