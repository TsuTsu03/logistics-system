"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

/** Periodically re-renders server components to simulate live updates. */
export function AutoRefresh({ seconds = 15 }: { seconds?: number }) {
  const router = useRouter();
  React.useEffect(() => {
    const t = setInterval(() => router.refresh(), seconds * 1000);
    return () => clearInterval(t);
  }, [router, seconds]);
  return null;
}
