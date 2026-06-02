import { MapPin } from "lucide-react";
import { ORDER_STATUS } from "@/lib/constants";
import { fmtDateTime } from "@/lib/format";
import type { OrderEvent } from "@/lib/types";

const DOT: Record<string, string> = {
  pending: "bg-muted-foreground",
  assigned: "bg-info",
  picked_up: "bg-indigo-500",
  in_transit: "bg-accent",
  delivered: "bg-success",
  failed: "bg-danger",
  cancelled: "bg-muted-foreground",
};

export function Timeline({ events }: { events: OrderEvent[] }) {
  if (events.length === 0) {
    return <p className="text-sm text-muted-foreground">No updates yet.</p>;
  }
  const ordered = [...events].reverse(); // newest first
  return (
    <ol className="relative space-y-5 pl-6">
      <span className="absolute left-[7px] top-1.5 bottom-1.5 w-px bg-border" />
      {ordered.map((e, i) => (
        <li key={e.id} className="relative">
          <span className={`absolute -left-[22px] top-1 size-3.5 rounded-full ring-4 ring-card ${DOT[e.status]} ${i === 0 ? "" : "opacity-70"}`} />
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-medium">{ORDER_STATUS[e.status].label}</p>
            <time className="text-xs text-muted-foreground">{fmtDateTime(e.created_at)}</time>
          </div>
          {e.note && <p className="text-sm text-muted-foreground">{e.note}</p>}
          {e.location && (
            <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="size-3" /> {e.location.lat.toFixed(4)}, {e.location.lng.toFixed(4)}
            </p>
          )}
        </li>
      ))}
    </ol>
  );
}
