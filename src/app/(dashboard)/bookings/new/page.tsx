import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { BookingForm } from "@/components/booking/booking-form";

export default function NewBookingPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="New Booking"
        description="Encode a shipment. A tracking code is generated automatically and it can be assigned to a driver."
      />
      <Card>
        <CardContent className="pt-6">
          <BookingForm mode="internal" />
        </CardContent>
      </Card>
    </div>
  );
}
