import { Truck, Wrench, AlertTriangle, Fuel } from "lucide-react";
import { getVehicles, getMaintenance, getExpenses } from "@/lib/data";
import { peso, fmtDate } from "@/lib/format";
import { VEHICLE_TYPE } from "@/lib/constants";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { VehicleStatusBadge } from "@/components/ui/status-badge";

const DAY = 86_400_000;

function expiryBadge(dateIso: string | null) {
  if (!dateIso) return <span className="text-muted-foreground">—</span>;
  const days = Math.round((+new Date(dateIso) - Date.now()) / DAY);
  if (days < 0) return <Badge tone="danger">Expired {fmtDate(dateIso)}</Badge>;
  if (days <= 30) return <Badge tone="warning">in {days}d · {fmtDate(dateIso)}</Badge>;
  return <span className="text-sm text-muted-foreground">{fmtDate(dateIso)}</span>;
}

export default function FleetPage() {
  const vehicles = getVehicles();
  const maintenance = getMaintenance();
  const expenses = getExpenses();

  const active = vehicles.filter((v) => v.status === "active").length;
  const inMaint = vehicles.filter((v) => v.status === "maintenance").length;
  const docAlerts = vehicles.filter((v) => {
    const reg = v.registration_expiry ? +new Date(v.registration_expiry) : Infinity;
    const ins = v.insurance_expiry ? +new Date(v.insurance_expiry) : Infinity;
    return reg < Date.now() + 30 * DAY || ins < Date.now() + 30 * DAY;
  });

  const fuelByVehicle = (id: string) =>
    expenses.filter((e) => e.vehicle_id === id && e.category === "fuel").reduce((s, e) => s + e.amount, 0);

  const upcoming = maintenance
    .filter((m) => m.next_due_date)
    .sort((a, b) => +new Date(a.next_due_date!) - +new Date(b.next_due_date!))
    .slice(0, 6);

  return (
    <div className="space-y-6">
      <PageHeader title="Fleet & Maintenance" description="PMS schedule, fuel spend, and alerts for registration and insurance renewals." />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total units" value={vehicles.length} icon={Truck} tone="primary" />
        <StatCard label="Active" value={active} icon={Truck} tone="success" />
        <StatCard label="In maintenance" value={inMaint} icon={Wrench} tone="warning" />
        <StatCard label="Documents expiring soon" value={docAlerts.length} icon={AlertTriangle} tone="danger" />
      </div>

      {docAlerts.length > 0 && (
        <Card className="border-warning/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base"><AlertTriangle className="size-4 text-warning" /> Renewal alerts</CardTitle>
            <CardDescription>Vehicles whose registration or insurance expires soon</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {docAlerts.map((v) => (
              <span key={v.id} className="rounded-md border border-warning/30 bg-warning/5 px-3 py-1.5 text-sm">
                <b>{v.plate_no}</b> — {v.registration_expiry && +new Date(v.registration_expiry) < Date.now() + 30 * DAY ? "Registration" : "Insurance"}
              </span>
            ))}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader><CardTitle>Vehicles</CardTitle></CardHeader>
        <CardContent className="px-0">
          <Table>
            <THead>
              <TR className="hover:bg-transparent">
                <TH>Plate</TH>
                <TH>Type</TH>
                <TH>Status</TH>
                <TH className="text-right">Odometer</TH>
                <TH>Registration</TH>
                <TH>Insurance</TH>
                <TH className="text-right">Fuel (cum.)</TH>
              </TR>
            </THead>
            <TBody>
              {vehicles.map((v) => (
                <TR key={v.id}>
                  <TD className="font-medium">{v.plate_no}</TD>
                  <TD className="text-sm">{VEHICLE_TYPE[v.type].label}<div className="text-xs text-muted-foreground">{v.make} {v.model}</div></TD>
                  <TD><VehicleStatusBadge status={v.status} /></TD>
                  <TD className="text-right tabular-nums text-sm">{v.odometer_km.toLocaleString()} km</TD>
                  <TD>{expiryBadge(v.registration_expiry)}</TD>
                  <TD>{expiryBadge(v.insurance_expiry)}</TD>
                  <TD className="text-right tabular-nums text-sm">{peso(fuelByVehicle(v.id), { decimals: false })}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Wrench className="size-4" /> Preventive Maintenance (PMS)</CardTitle>
          <CardDescription>Upcoming schedules</CardDescription>
        </CardHeader>
        <CardContent className="px-0">
          <Table>
            <THead>
              <TR className="hover:bg-transparent">
                <TH>Vehicle</TH>
                <TH>Type</TH>
                <TH>Description</TH>
                <TH>Next due</TH>
                <TH className="text-right">Last cost</TH>
              </TR>
            </THead>
            <TBody>
              {upcoming.map((m) => (
                <TR key={m.id}>
                  <TD className="font-medium">{m.vehicle.plate_no}</TD>
                  <TD className="text-sm capitalize">{m.type}</TD>
                  <TD className="max-w-[260px] truncate text-sm text-muted-foreground">{m.description}</TD>
                  <TD>{expiryBadge(m.next_due_date)}</TD>
                  <TD className="text-right tabular-nums text-sm">{peso(m.cost, { decimals: false })}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
