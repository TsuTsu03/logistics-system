import { Banknote, Wallet, TrendingUp, Hourglass } from "lucide-react";
import { getRemittances, getOrders } from "@/lib/data";
import { peso } from "@/lib/format";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { RemitTable } from "@/components/cod/remit-table";

export default function CodPage() {
  const remittances = getRemittances();
  const orders = getOrders();

  const codOnRoad = orders
    .filter((o) => o.payment_method === "cod" && !o.cod_collected && ["assigned", "picked_up", "in_transit"].includes(o.status))
    .reduce((s, o) => s + o.cod_amount, 0);
  const collected = orders.filter((o) => o.cod_collected).reduce((s, o) => s + o.cod_amount, 0);
  const expected = remittances.reduce((s, r) => s + r.amount_expected, 0);
  const remitted = remittances.reduce((s, r) => s + r.amount_remitted, 0);
  const toRemit = expected - remitted;

  const rows = remittances.map((r) => ({
    id: r.id,
    driverName: r.driver.full_name,
    period_start: r.period_start,
    period_end: r.period_end,
    amount_expected: r.amount_expected,
    amount_remitted: r.amount_remitted,
    status: r.status,
    reference_no: r.reference_no,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="COD & Remittance"
        description="Track COD per rider, auto-compute what's due, and reconcile via GCash, Maya, or bank."
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="COD in transit" value={peso(codOnRoad, { decimals: false })} icon={Banknote} tone="info" hint="Not yet collected" />
        <StatCard label="Collected (all)" value={peso(collected, { decimals: false })} icon={TrendingUp} tone="success" hint="Cash held by riders" />
        <StatCard label="Due to remit" value={peso(toRemit, { decimals: false })} icon={Hourglass} tone="warning" hint="Balance this period" />
        <StatCard label="Remitted" value={peso(remitted, { decimals: false })} icon={Wallet} tone="primary" hint="Verified payments" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Remittance per rider</CardTitle>
          <CardDescription>Click “Remit” to record a GCash, Maya, bank, or cash payment received.</CardDescription>
        </CardHeader>
        <CardContent className="px-0">
          <RemitTable rows={rows} />
        </CardContent>
      </Card>
    </div>
  );
}
