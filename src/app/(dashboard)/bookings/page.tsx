import Link from "next/link";
import { Plus, Link2, Clock, PackageCheck } from "lucide-react";
import { getOrders } from "@/lib/data";
import { peso, fromNow } from "@/lib/format";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { EmptyState } from "@/components/ui/empty-state";
import { ServiceBadge, PaymentBadge } from "@/components/ui/status-badge";
import { ShareLink } from "@/components/booking/share-link";
import { AutoAssignButton } from "@/components/orders/assign-button";

export default function BookingsPage() {
  const pending = getOrders({ status: "pending" });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Bookings"
        description="Accept orders online or encode them yourself — no more scattered text and Messenger bookings."
      >
        <Link href="/bookings/new">
          <Button><Plus /> New Booking</Button>
        </Link>
      </PageHeader>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Link2 className="size-4 text-primary" /> Self-service booking link
          </CardTitle>
          <CardDescription>
            Share this link on your Facebook page, Viber, or website. Customers can book on their
            own — so you no longer need to answer every call and text.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ShareLink />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Clock className="size-4 text-warning" /> Pending — needs a driver
            </CardTitle>
            <CardDescription>{pending.length} booking{pending.length !== 1 ? "s" : ""} awaiting assignment</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="px-0">
          {pending.length === 0 ? (
            <EmptyState
              icon={PackageCheck}
              title="Nothing pending!"
              description="Every booking has been assigned to a driver. Great work! 👏"
              className="mx-5"
            />
          ) : (
            <Table>
              <THead>
                <TR className="hover:bg-transparent">
                  <TH>Tracking</TH>
                  <TH>Recipient & Address</TH>
                  <TH>Service</TH>
                  <TH>COD</TH>
                  <TH>Booked</TH>
                  <TH className="text-right">Action</TH>
                </TR>
              </THead>
              <TBody>
                {pending.map((o) => (
                  <TR key={o.id}>
                    <TD>
                      <Link href={`/orders/${o.id}`} className="font-mono text-xs font-medium text-primary hover:underline">
                        {o.tracking_code}
                      </Link>
                    </TD>
                    <TD>
                      <div className="font-medium">{o.recipient_name}</div>
                      <div className="max-w-[240px] truncate text-xs text-muted-foreground">{o.recipient_address}</div>
                    </TD>
                    <TD><ServiceBadge type={o.service_type} /></TD>
                    <TD>
                      {o.cod_amount > 0 ? (
                        <span className="text-sm font-medium">{peso(o.cod_amount)}</span>
                      ) : (
                        <PaymentBadge method={o.payment_method} />
                      )}
                    </TD>
                    <TD className="text-xs text-muted-foreground">{fromNow(o.created_at)}</TD>
                    <TD className="text-right">
                      <AutoAssignButton orderId={o.id} size="sm" variant="outline" />
                    </TD>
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
