"use client";

import * as React from "react";
import { Wand2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { optimizeRouteAction } from "@/app/actions";

export function OptimizeButton({ routeId }: { routeId: string }) {
  const [pending, start] = React.useTransition();
  const [result, setResult] = React.useState<{ before: number; after: number } | null>(null);

  return (
    <div className="flex items-center gap-2">
      {result && (
        <span className="text-xs text-success">
          {result.before} → {result.after} km (−{Math.max(0, Math.round(((result.before - result.after) / (result.before || 1)) * 100))}%)
        </span>
      )}
      <Button
        size="sm"
        variant="outline"
        disabled={pending}
        onClick={() => start(async () => setResult(await optimizeRouteAction(routeId)))}
      >
        {pending ? <Loader2 className="animate-spin" /> : <Wand2 />}
        {pending ? "Optimizing…" : "Optimize"}
      </Button>
    </div>
  );
}
