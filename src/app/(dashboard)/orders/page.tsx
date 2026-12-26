import Link from "next/link";
import { Plus, Search, Package } from "lucide-react";
import { getOrders } from "@/lib/data";
import { peso, fromNow } from "@/lib/format";
import { ORDER_STATUS } from "@/lib/constants";
import type { OrderStatus } from "@/lib/types";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { EmptyState } from "@/components/ui/empty-state";
import { OrderStatusBadge, PaymentBadge, ServiceBadge } from "@/components/ui/status-badge";
import { cn } from "@/lib/utils";

const TABS: (OrderStatus | "all")[] = [
  "all", "pending", "assigned", "picked_up", "in_transit", "delivered", "failed", "cancelled",
];

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const status = (TABS.includes(sp.status as OrderStatus) ? sp.status : "all") as OrderStatus | "all";
  const q = sp.q ?? "";

  const all = getOrders();
  const orders = getOrders({ status, search: q });
  const count = (s: OrderStatus | "all") =>
    s === "all" ? all.length : all.filter((o) => o.status === s).length;

  return (
    <div className="space-y-6">
      <PageHeader title="Orders" description="A centralized view of every shipment — from pending to delivered.">
        <Link href="/bookings/new">
          <Button><Plus /> New Booking</Button>
        </Link>
      </PageHeader>

      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => {
          const active = status === t;
          const label = t === "all" ? "All" : ORDER_STATUS[t].label;
          return (
            <Link
              key={t}
              href={t === "all" ? "/orders" : `/orders?status=${t}`}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:bg-muted",
              )}
            >
              {label}
              <span className={cn("rounded-full px-1.5 text-xs", active ? "bg-primary-foreground/20" : "bg-muted")}>
                {count(t)}
              </span>
            </Link>
          );
        })}
      </div>

      {/* Search */}
      <form action="/orders" className="relative max-w-md">
        {status !== "all" && <input type="hidden" name="status" value={status} />}
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          name="q"
          defaultValue={q}
          placeholder="Search tracking code, name, address…"
          className="h-10 w-full rounded-lg border border-input bg-card pl-9 pr-3 text-sm shadow-sm focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
        />
      </form>

      <Card>
        <CardContent className="px-0">
          {orders.length === 0 ? (
            <EmptyState
              icon={Package}
              title="No orders here"
              description={q ? `No matches for "${q}".` : "No orders in this status yet."}
              className="mx-5"
            />
          ) : (
            <Table>
              <THead>
                <TR className="hover:bg-transparent">
                  <TH>Tracking</TH>
                  <TH>Recipient</TH>
                  <TH>Service</TH>
                  <TH>Status</TH>
                  <TH>Driver</TH>
                  <TH>Payment / COD</TH>
                  <TH className="text-right">Created</TH>
                </TR>
              </THead>
              <TBody>
                {orders.map((o) => (
                  <TR key={o.id}>
                    <TD>
                      <Link href={`/orders/${o.id}`} className="font-mono text-xs font-medium text-primary hover:underline">
                        {o.tracking_code}
                      </Link>
                    </TD>
                    <TD>
                      <div className="font-medium">{o.recipient_name}</div>
                      <div className="max-w-[220px] truncate text-xs text-muted-foreground">{o.recipient_address}</div>
                    </TD>
                    <TD><ServiceBadge type={o.service_type} /></TD>
                    <TD><OrderStatusBadge status={o.status} /></TD>
                    <TD className="text-sm">{o.driver?.full_name ?? <span className="text-muted-foreground">—</span>}</TD>
                    <TD>
                      <div className="flex flex-col gap-0.5">
                        <PaymentBadge method={o.payment_method} />
                        {o.cod_amount > 0 && (
                          <span className={cn("text-xs", o.cod_collected ? "text-success" : "text-muted-foreground")}>
                            {peso(o.cod_amount)} {o.cod_collected ? "✓ collected" : ""}
                          </span>
                        )}
                      </div>
                    </TD>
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
