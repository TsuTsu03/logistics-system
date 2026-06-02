import Link from "next/link";
import { Building2, Users, Repeat, Phone } from "lucide-react";
import { getCustomers } from "@/lib/data";
import { peso, fromNow } from "@/lib/format";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardContent } from "@/components/ui/card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";

export default function CustomersPage() {
  const customers = getCustomers().sort((a, b) => b.orderCount - a.orderCount);
  const sukis = customers.filter((c) => c.orderCount >= 4).length;
  const totalBilled = customers.reduce((s, c) => s + c.totalBilled, 0);

  return (
    <div className="space-y-6">
      <PageHeader title="Customers (CRM)" description="A database of every client, their transaction history, and one-click rebooking for regulars." />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        <StatCard label="Total clients" value={customers.length} icon={Building2} tone="primary" />
        <StatCard label="Regulars (4+ orders)" value={sukis} icon={Repeat} tone="accent" />
        <StatCard label="Lifetime billed" value={peso(totalBilled, { decimals: false })} icon={Users} tone="success" />
      </div>

      <Card>
        <CardContent className="px-0">
          <Table>
            <THead>
              <TR className="hover:bg-transparent">
                <TH>Client</TH>
                <TH>Contact</TH>
                <TH className="text-right">Orders</TH>
                <TH className="text-right">Total billed</TH>
                <TH className="text-right">Last order</TH>
              </TR>
            </THead>
            <TBody>
              {customers.map((c) => (
                <TR key={c.id}>
                  <TD>
                    <Link href={`/customers/${c.id}`} className="font-medium text-primary hover:underline">{c.name}</Link>
                    <div className="text-xs text-muted-foreground">{c.contact_person}</div>
                  </TD>
                  <TD className="text-sm text-muted-foreground"><span className="inline-flex items-center gap-1.5"><Phone className="size-3" /> {c.phone}</span></TD>
                  <TD className="text-right tabular-nums">{c.orderCount}</TD>
                  <TD className="text-right tabular-nums">{peso(c.totalBilled, { decimals: false })}</TD>
                  <TD className="text-right text-xs text-muted-foreground">{c.lastOrder ? fromNow(c.lastOrder) : "—"}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
