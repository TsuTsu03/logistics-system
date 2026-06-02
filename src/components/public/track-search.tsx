"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { PackageSearch } from "lucide-react";
import { Button } from "@/components/ui/button";

export function TrackSearch({ defaultValue = "" }: { defaultValue?: string }) {
  const router = useRouter();
  const [code, setCode] = React.useState(defaultValue);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (code.trim()) router.push(`/track/${encodeURIComponent(code.trim())}`);
      }}
      className="flex flex-col gap-2 sm:flex-row"
    >
      <input
        value={code}
        onChange={(e) => setCode(e.target.value.toUpperCase())}
        placeholder="hal. BYH-100001"
        className="h-12 flex-1 rounded-md border border-input bg-card px-4 font-mono text-lg shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
      <Button type="submit" size="lg" className="h-12">
        <PackageSearch /> Track
      </Button>
    </form>
  );
}
