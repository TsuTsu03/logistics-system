"use client";

import * as React from "react";
import { Copy, ExternalLink, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

const noChanges = () => () => {};

export function ShareLink() {
  const [copied, setCopied] = React.useState(false);
  const origin = React.useSyncExternalStore(noChanges, () => window.location.origin, () => "");
  const url = `${origin}/book`;

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <code className="flex-1 truncate rounded-md border border-border bg-muted/50 px-3 py-2 text-sm">
        {url || "…"}
      </code>
      <div className="flex gap-2">
        <Button
          variant="outline"
          onClick={() => {
            navigator.clipboard?.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
        >
          {copied ? <Check className="text-success" /> : <Copy />}
          {copied ? "Copied!" : "Copy link"}
        </Button>
        <a href={url} target="_blank" rel="noreferrer">
          <Button variant="ghost">
            <ExternalLink /> Open
          </Button>
        </a>
      </div>
    </div>
  );
}
