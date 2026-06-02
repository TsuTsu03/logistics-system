import { Users, UserCheck, Truck, Star } from "lucide-react";
import { getDrivers, getAttendance } from "@/lib/data";
import { getReports } from "@/lib/analytics";
import { peso, fmtTime, fmtPhone } from "@/lib/format";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { DriverStatusBadge } from "@/components/ui/status-badge";

export default function DriversPage() {
  const drivers = getDrivers();
  const attendance = getAttendance();
  const perf = getReports().driverPerformance;

  const available = drivers.filter((d) => d.status === "available").length;
  const onTrip = drivers.filter((d) => d.status === "on_trip").length;
  const avgRating = drivers.length ? (drivers.reduce((s, d) => s + d.rating, 0) / drivers.length).toFixed(1) : "—";

  const att = (id: string) => attendance.find((a) => a.driver_id === id);
  const pf = (id: string) => perf.find((p) => p.id === id);

  return (
    <div className="space-y-6">
      <PageHeader title="Drivers & Staff" description="Attendance, trip logs, performance (on-time rate), and commission/COD per rider." />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total riders" value={drivers.length} icon={Users} tone="primary" />
        <StatCard label="Available" value={available} icon={UserCheck} tone="success" />
        <StatCard label="On trip" value={onTrip} icon={Truck} tone="accent" />
        <StatCard label="Avg rating" value={`${avgRating} ★`} icon={Star} tone="warning" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Roster & performance</CardTitle>
          <CardDescription>Today&rsquo;s attendance summary and all-time performance</CardDescription>
        </CardHeader>
        <CardContent className="px-0">
          <Table>
            <THead>
              <TR className="hover:bg-transparent">
                <TH>Rider</TH>
                <TH>Status</TH>
                <TH>Clock-in</TH>
                <TH className="text-right">Active</TH>
                <TH className="text-right">Delivered</TH>
                <TH className="text-right">On-time</TH>
                <TH className="text-right">Rating</TH>
                <TH className="text-right">COD collected</TH>
              </TR>
            </THead>
            <TBody>
              {drivers.map((d) => {
                const a = att(d.id);
                const p = pf(d.id);
                return (
                  <TR key={d.id}>
                    <TD>
                      <div className="font-medium">{d.full_name}</div>
                      <div className="text-xs text-muted-foreground">{fmtPhone(d.phone)}</div>
                    </TD>
                    <TD><DriverStatusBadge status={d.status} /></TD>
                    <TD className="text-sm text-muted-foreground">{a?.clock_in ? fmtTime(a.clock_in) : "—"}</TD>
                    <TD className="text-right tabular-nums">{d.activeOrders}</TD>
                    <TD className="text-right tabular-nums">{p?.delivered ?? 0}</TD>
                    <TD className="text-right tabular-nums">
                      <span className={p && p.onTime >= 90 ? "text-success" : p && p.onTime >= 75 ? "text-warning" : "text-danger"}>
                        {p?.onTime ?? 100}%
                      </span>
                    </TD>
                    <TD className="text-right tabular-nums">{d.rating} ★</TD>
                    <TD className="text-right tabular-nums">{peso(p?.codCollected ?? 0, { decimals: false })}</TD>
                  </TR>
                );
              })}
            </TBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
