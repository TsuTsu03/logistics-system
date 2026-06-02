import { PackageSearch } from "lucide-react";
import { PublicHeader } from "@/components/public/public-header";
import { TrackSearch } from "@/components/public/track-search";

export default function TrackLandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/5 to-background">
      <PublicHeader />
      <main className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="mb-4 flex justify-center">
          <span className="flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <PackageSearch className="size-8" />
          </span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Where is your shipment? 📦</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Enter the tracking code you were given to see real-time status and location.
        </p>
        <div className="mt-6">
          <TrackSearch />
        </div>
        <p className="mt-4 text-xs text-muted-foreground">Try: <span className="font-mono">BYH-100001</span></p>
      </main>
    </div>
  );
}
