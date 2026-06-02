import { peso } from "@/lib/format";

/** Grouped vertical bars (two series) — e.g. created vs delivered per day. */
export function GroupedBars({
  data,
  labelKey = "label",
  series,
}: {
  data: Array<Record<string, string | number>>;
  labelKey?: string;
  series: { key: string; label: string; color: string }[];
}) {
  const max = Math.max(
    1,
    ...data.flatMap((d) => series.map((s) => Number(d[s.key]) || 0)),
  );
  return (
    <div>
      <div className="flex items-end justify-between gap-3" style={{ height: 160 }}>
        {data.map((d, i) => (
          <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
            <div className="flex h-full w-full items-end justify-center gap-1">
              {series.map((s) => (
                <div
                  key={s.key}
                  className="w-3 rounded-t transition-all sm:w-4"
                  style={{
                    height: `${((Number(d[s.key]) || 0) / max) * 100}%`,
                    background: s.color,
                    minHeight: 2,
                  }}
                  title={`${s.label}: ${d[s.key]}`}
                />
              ))}
            </div>
            <span className="text-[10px] text-muted-foreground">{String(d[labelKey])}</span>
          </div>
        ))}
      </div>
      <div className="mt-3 flex justify-center gap-4">
        {series.map((s) => (
          <span key={s.key} className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="size-2.5 rounded-sm" style={{ background: s.color }} />
            {s.label}
          </span>
        ))}
      </div>
    </div>
  );
}

/** Horizontal bars for ranked monetary breakdowns. */
export function HBars({
  data,
  money = true,
}: {
  data: { label: string; value: number; color?: string }[];
  money?: boolean;
}) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <ul className="space-y-3">
      {data.map((d) => (
        <li key={d.label}>
          <div className="mb-1 flex items-center justify-between text-sm">
            <span className="text-muted-foreground">{d.label}</span>
            <span className="font-medium tabular-nums">{money ? peso(d.value, { decimals: false }) : d.value}</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full"
              style={{ width: `${(d.value / max) * 100}%`, background: d.color ?? "var(--primary)" }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
