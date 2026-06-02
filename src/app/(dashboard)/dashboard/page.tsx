import Link from "next/link";
import {
  Package,
  Truck,
  Clock,
  CheckCircle2,
  Wallet,
  Banknote,
  Users,
  TrendingUp,
  AlertTriangle,
} from "lucide-react";
import { getDashboard } from "@/lib/analytics";
import { peso, pesoCompact, fmtDate, fromNow } from "@/lib/format";
import { ORDER_STATUS } from "@/lib/constants";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Donut } from "@/components/charts/donut";
import { GroupedBars } from "@/components/charts/bars";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { OrderStatusBadge, PaymentBadge } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";

const STATUS_HEX: Record<string, string> = {
  pending: "#94a3b8",
  assigned: "#0891b2",
  picked_up: "#6366f1",
  in_transit: "#f97316",
  delivered: "#15a34a",
  failed: "#e11d48",
  cancelled: "#cbd5e1",
};

export default function DashboardPage() {
  const { kpis, statusBreakdown, trend, recent } = getDashboard();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description={`Your operations at a glance · ${fmtDate(new Date())}`}
      >
        <Link href="/reports">
          <Button variant="outline" size="sm">
            <TrendingUp className="size-4" /> View reports
          </Button>
        </Link>
      </PageHeader>

      {/* KPI row 1 */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Orders today" value={kpis.ordersToday} icon={Package} tone="primary" hint={`${kpis.deliveredToday} delivered today`} />
        <StatCard label="Active deliveries" value={kpis.activeDeliveries} icon={Truck} tone="accent" hint="Assigned & in transit" />
        <StatCard label="Pending bookings" value={kpis.pendingBookings} icon={Clock} tone="warning" hint="Awaiting a driver" />
        <StatCard label="Success rate" value={`${kpis.successRate}%`} icon={CheckCircle2} tone="success" hint="Delivered vs. failed" />
      </div>

      {/* KPI row 2 */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Revenue (month)" value={pesoCompact(kpis.revenueMonth)} icon={TrendingUp} tone="success" hint="Delivered shipping fees" />
        <StatCard label="COD in transit" value={pesoCompact(kpis.codOnRoad)} icon={Banknote} tone="info" hint="Not yet collected" />
        <StatCard label="COD to remit" value={pesoCompact(kpis.codToRemit)} icon={Wallet} tone="warning" hint="Held by riders" />
        <StatCard label="Available drivers" value={`${kpis.availableDrivers}/${kpis.totalDrivers}`} icon={Users} tone="primary" hint={`Fleet: ${kpis.fleetActive}/${kpis.fleetTotal} active`} />
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>7-day trend</CardTitle>
            <CardDescription>Bookings received vs. deliveries completed</CardDescription>
          </CardHeader>
          <CardContent>
            <GroupedBars
              data={trend}
              series={[
                { key: "created", label: "Booked", color: "#2563eb" },
                { key: "delivered", label: "Delivered", color: "#15a34a" },
              ]}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Order status</CardTitle>
            <CardDescription>All shipments</CardDescription>
          </CardHeader>
          <CardContent>
            <Donut
              centerValue={statusBreakdown.reduce((s, x) => s + x.count, 0)}
              centerLabel="orders"
              segments={statusBreakdown
                .filter((s) => s.count > 0)
                .map((s) => ({ label: ORDER_STATUS[s.status].label, value: s.count, color: STATUS_HEX[s.status] }))}
            />
          </CardContent>
        </Card>
      </div>

      {/* Alerts + recent */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Latest orders</CardTitle>
              <CardDescription>Real-time from incoming bookings</CardDescription>
            </div>
            <Link href="/orders">
              <Button variant="outline" size="sm">View all</Button>
            </Link>
          </CardHeader>
          <CardContent className="px-0">
            <Table>
              <THead>
                <TR className="hover:bg-transparent">
                  <TH>Tracking</TH>
                  <TH>Recipient</TH>
                  <TH>Status</TH>
                  <TH>Payment</TH>
                  <TH className="text-right">Created</TH>
                </TR>
              </THead>
              <TBody>
                {recent.map((o) => (
                  <TR key={o.id}>
                    <TD>
                      <Link href={`/orders/${o.id}`} className="font-mono text-xs font-medium text-primary hover:underline">
                        {o.tracking_code}
                      </Link>
                    </TD>
                    <TD>
                      <div className="font-medium">{o.recipient_name}</div>
                      <div className="max-w-[200px] truncate text-xs text-muted-foreground">{o.recipient_address}</div>
                    </TD>
                    <TD><OrderStatusBadge status={o.status} /></TD>
                    <TD>
                      <div className="flex flex-col gap-0.5">
                        <PaymentBadge method={o.payment_method} />
                        {o.cod_amount > 0 && <span className="text-xs text-muted-foreground">{peso(o.cod_amount)}</span>}
                      </div>
                    </TD>
                    <TD className="text-right text-xs text-muted-foreground">{fromNow(o.created_at)}</TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="size-4 text-warning" /> Alerts
            </CardTitle>
            <CardDescription>Needs your attention</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <AlertRow tone="warning" label="Vehicle documents expiring soon" value={`${kpis.docAlerts} units`} href="/fleet" />
            <AlertRow tone="info" label="COD pending remittance" value={peso(kpis.codToRemit, { decimals: false })} href="/cod" />
            <AlertRow tone="muted" label="Pending bookings" value={`${kpis.pendingBookings} orders`} href="/orders?status=pending" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function AlertRow({ tone, label, value, href }: { tone: string; label: string; value: string; href: string }) {
  const dot: Record<string, string> = {
    warning: "bg-warning",
    info: "bg-info",
    muted: "bg-muted-foreground",
  };
  return (
    <Link href={href} className="flex items-center gap-3 rounded-lg border border-border p-3 transition-colors hover:bg-muted/50">
      <span className={`size-2 shrink-0 rounded-full ${dot[tone]}`} />
      <span className="flex-1 text-muted-foreground">{label}</span>
      <span className="font-semibold">{value}</span>
    </Link>
  );
}
