import { TrendingUp, TrendingDown, Wallet, PackageCheck } from "lucide-react";
import { getReports } from "@/lib/analytics";
import { peso } from "@/lib/format";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { HBars } from "@/components/charts/bars";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";

const CAT_COLOR: Record<string, string> = {
  fuel: "#f97316",
  salary: "#1d4ed8",
  maintenance: "#0891b2",
  toll: "#6366f1",
  parking: "#94a3b8",
  other: "#cbd5e1",
};

export default function ReportsPage() {
  const r = getReports();
  const margin = r.totals.revenue ? Math.round((r.totals.profit / r.totals.revenue) * 100) : 0;

  return (
    <div className="space-y-6">
      <PageHeader title="Reports & Analytics" description="Make smarter decisions — sales, expenses, and your most profitable routes and clients." />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Revenue" value={peso(r.totals.revenue, { decimals: false })} icon={TrendingUp} tone="success" />
        <StatCard label="Expenses" value={peso(r.totals.expenses, { decimals: false })} icon={TrendingDown} tone="danger" />
        <StatCard label="Net profit" value={peso(r.totals.profit, { decimals: false })} icon={Wallet} tone="primary" hint={`${margin}% margin`} />
        <StatCard label="Deliveries" value={r.totals.deliveries} icon={PackageCheck} tone="accent" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Revenue by service</CardTitle><CardDescription>Shipping fees from delivered orders</CardDescription></CardHeader>
          <CardContent>
            <HBars data={r.revenueByService.map((s) => ({ label: s.label, value: s.value, color: "#16a34a" }))} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Expense breakdown</CardTitle><CardDescription>Fuel, salaries, maintenance, and more</CardDescription></CardHeader>
          <CardContent>
            <HBars data={r.expenseByCategory.map((e) => ({ label: e.category, value: e.value, color: CAT_COLOR[e.category] }))} />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Top clients</CardTitle><CardDescription>By revenue</CardDescription></CardHeader>
          <CardContent className="px-0">
            <Table>
              <THead><TR className="hover:bg-transparent"><TH>Client</TH><TH className="text-right">Orders</TH><TH className="text-right">Revenue</TH></TR></THead>
              <TBody>
                {r.topClients.map((c) => (
                  <TR key={c.name}><TD className="font-medium">{c.name}</TD><TD className="text-right tabular-nums">{c.orders}</TD><TD className="text-right tabular-nums">{peso(c.revenue, { decimals: false })}</TD></TR>
                ))}
              </TBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Busiest lanes</CardTitle><CardDescription>By number of shipments</CardDescription></CardHeader>
          <CardContent className="px-0">
            <Table>
              <THead><TR className="hover:bg-transparent"><TH>Lane</TH><TH className="text-right">Orders</TH></TR></THead>
              <TBody>
                {r.topRoutes.map((rt) => (
                  <TR key={rt.lane}><TD className="text-sm">{rt.lane}</TD><TD className="text-right tabular-nums">{rt.orders}</TD></TR>
                ))}
              </TBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Driver performance</CardTitle><CardDescription>On-time rate and COD collection per rider</CardDescription></CardHeader>
        <CardContent className="px-0">
          <Table>
            <THead>
              <TR className="hover:bg-transparent">
                <TH>Rider</TH><TH className="text-right">Delivered</TH><TH className="text-right">Failed</TH>
                <TH className="text-right">On-time</TH><TH className="text-right">Rating</TH><TH className="text-right">COD collected</TH>
              </TR>
            </THead>
            <TBody>
              {r.driverPerformance.map((d) => (
                <TR key={d.id}>
                  <TD className="font-medium">{d.name}</TD>
                  <TD className="text-right tabular-nums">{d.delivered}</TD>
                  <TD className="text-right tabular-nums">{d.failed}</TD>
                  <TD className="text-right tabular-nums"><span className={d.onTime >= 90 ? "text-success" : d.onTime >= 75 ? "text-warning" : "text-danger"}>{d.onTime}%</span></TD>
                  <TD className="text-right tabular-nums">{d.rating} ★</TD>
                  <TD className="text-right tabular-nums">{peso(d.codCollected, { decimals: false })}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
