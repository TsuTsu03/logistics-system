"use client";

import * as React from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { resetDemoAction } from "@/app/actions";

export function ResetDemoButton() {
  const [pending, start] = React.useTransition();
  return (
    <Button
      variant="ghost"
      size="sm"
      title="Reset demo data"
      disabled={pending}
      onClick={() => start(() => resetDemoAction())}
      className="hidden text-muted-foreground sm:inline-flex"
    >
      <RotateCcw className={pending ? "animate-spin" : ""} />
      Reset demo
    </Button>
  );
}
