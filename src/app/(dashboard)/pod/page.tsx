import Link from "next/link";
import { ClipboardCheck, MapPin, FileSignature, Camera, User } from "lucide-react";
import { getOrders } from "@/lib/data";
import { fmtDateTime } from "@/lib/format";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";

export default function PodPage() {
  const delivered = getOrders().filter((o) => o.pod);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Proof of Delivery"
        description="Digital POD — e-signature, photo, GPS, and timestamp. Nothing gets lost like paper slips."
      >
        <Badge tone="success">{delivered.length} captured</Badge>
      </PageHeader>

      {delivered.length === 0 ? (
        <EmptyState icon={ClipboardCheck} title="No POD yet" description="Proof of delivery records appear here once shipments are delivered." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {delivered.map((o) => (
            <Card key={o.id} className="overflow-hidden">
              <CardContent className="space-y-3 p-4">
                <div className="flex items-center justify-between">
                  <Link href={`/orders/${o.id}`} className="font-mono text-xs font-medium text-primary hover:underline">
                    {o.tracking_code}
                  </Link>
                  <span className="text-xs text-muted-foreground">{fmtDateTime(o.pod!.created_at)}</span>
                </div>

                <div className="aspect-[3/1] overflow-hidden rounded-md border border-border bg-white">
                  {o.pod!.signature_url ? (
                    <img src={o.pod!.signature_url} alt="signature" className="h-full w-full object-contain" />
                  ) : o.pod!.photo_url ? (
                    <img src={o.pod!.photo_url} alt="proof" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center gap-1.5 text-xs text-muted-foreground">
                      <FileSignature className="size-4" /> Confirmed (no signature image)
                    </div>
                  )}
                </div>

                <div className="space-y-1 text-sm">
                  <p className="inline-flex items-center gap-1.5"><User className="size-3.5 text-muted-foreground" /> {o.pod!.received_by}</p>
                  <p className="truncate text-xs text-muted-foreground"><MapPin className="mr-1 inline size-3" />{o.recipient_address}</p>
                  {o.driver && <p className="text-xs text-muted-foreground">Rider: {o.driver.full_name}</p>}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {o.pod!.signature_url && <Badge tone="info"><FileSignature className="size-3" /> Signature</Badge>}
                  {o.pod!.photo_url && <Badge tone="accent"><Camera className="size-3" /> Photo</Badge>}
                  {o.pod!.location && <Badge tone="muted"><MapPin className="size-3" /> GPS</Badge>}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
