import Link from "next/link";
import { Truck, PackagePlus } from "lucide-react";
import { ORG_NAME, ORG_TAGLINE } from "@/lib/constants";

export function PublicHeader() {
  return (
    <header className="border-b border-border bg-card/70 backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
        <Link href="/track" className="flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Truck className="size-5" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-bold">{ORG_NAME}</span>
            <span className="text-[10px] text-muted-foreground">{ORG_TAGLINE}</span>
          </span>
        </Link>
        <Link href="/book" className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
          <PackagePlus className="size-4" /> Book a shipment
        </Link>
      </div>
    </header>
  );
}
