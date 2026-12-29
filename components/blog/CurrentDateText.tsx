"use client";

import { useEffect, useState } from "react";

export function CurrentDateText({ fallback }: { fallback?: string }) {
  const [dateStr, setDateStr] = useState<string>(fallback ?? "");

  useEffect(() => {
    setDateStr(
      new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    );
  }, []);

  return <span suppressHydrationWarning>{dateStr}</span>;
}
