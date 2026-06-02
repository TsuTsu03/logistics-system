import * as React from "react";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  icon: Icon,
  hint,
  tone = "primary",
  className,
}: {
  label: string;
  value: React.ReactNode;
  icon?: React.ComponentType<{ className?: string }>;
  hint?: React.ReactNode;
  tone?: "primary" | "accent" | "success" | "warning" | "danger" | "info";
  className?: string;
}) {
  const toneBg: Record<string, string> = {
    primary: "bg-primary/10 text-primary ring-primary/15",
    accent: "bg-accent/10 text-accent ring-accent/15",
    success: "bg-success/10 text-success ring-success/15",
    warning: "bg-warning/10 text-warning ring-warning/15",
    danger: "bg-danger/10 text-danger ring-danger/15",
    info: "bg-info/10 text-info ring-info/15",
  };
  return (
    <div
      className={cn(
        "elevate group rounded-xl border border-border bg-card p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-pop)]",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[13px] font-medium text-muted-foreground">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-foreground">{value}</p>
          {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
        </div>
        {Icon && (
          <div className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset transition-transform group-hover:scale-105", toneBg[tone])}>
            <Icon className="size-5" />
          </div>
        )}
      </div>
    </div>
  );
}
