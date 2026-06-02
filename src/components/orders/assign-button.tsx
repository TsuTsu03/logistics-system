"use client";

import * as React from "react";
import { Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { autoAssignAction } from "@/app/actions";
import type { ButtonProps } from "@/components/ui/button";

export function AutoAssignButton({
  orderId,
  children = "Auto-assign",
  ...props
}: { orderId: string } & ButtonProps) {
  const [pending, start] = React.useTransition();
  return (
    <Button
      {...props}
      disabled={pending}
      onClick={() => start(() => autoAssignAction(orderId))}
    >
      {pending ? <Loader2 className="animate-spin" /> : <Sparkles />}
      {pending ? "Assigning…" : children}
    </Button>
  );
}
