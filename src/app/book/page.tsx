import Link from "next/link";
import { Truck, PackageSearch } from "lucide-react";
import { ORG_TAGLINE } from "@/lib/constants";
import { getOrg } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { BookingForm } from "@/components/booking/booking-form";
import { Card, CardContent } from "@/components/ui/card";

export default function PublicBookPage() {
  const org = getOrg();
  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/5 to-background">
      <header className="border-b border-border bg-card/70 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <Link href="/book" className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Truck className="size-5" />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="font-bold">{org.name}</span>
              <span className="text-[10px] text-muted-foreground">{ORG_TAGLINE}</span>
            </span>
          </Link>
          <Link href="/track" className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
            <PackageSearch className="size-4" /> Track a shipment
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Book a shipment 🚚</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Fill out the form below. You&rsquo;ll receive a tracking code to monitor your shipment.
          </p>
        </div>
        {!isSupabaseConfigured() && (
          <p className="mb-4 rounded-lg border border-warning/40 bg-warning/10 px-4 py-3 text-sm">
            This is a shared demo. Other visitors can see what you enter, so please use made-up names and numbers.
          </p>
        )}
        <Card>
          <CardContent className="pt-6">
            <BookingForm mode="public" />
          </CardContent>
        </Card>
        <p className="mt-6 text-center text-xs text-muted-foreground">
          Powered by {org.name} • {ORG_TAGLINE}
        </p>
      </main>
    </div>
  );
}
