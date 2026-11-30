"use client";

import { useSyncExternalStore } from "react";
import { freshness } from "@/lib/types";

const dot = { fresh: "bg-emerald-500", check: "bg-amber-500", stale: "bg-red-500", unknown: "bg-slate-400" } as const;
const labels = { fresh: "Links checked", check: "Links due for check", stale: "Links may be stale", unknown: "Links checked" } as const;

// Today's date is read in the browser only, so prerendered pages never bake in a stale "Verified".
const noop = () => () => {};
const todayISO = () => new Date().toISOString().slice(0, 10);

function fmt(d: string) {
  const [y, m, day] = d.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, day)).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}

export function FreshnessBadge({ lastChecked, verifiedBy }: { lastChecked: string; verifiedBy: "machine" | "human" }) {
  const today = useSyncExternalStore(noop, todayISO, () => null);
  const level = today ? freshness(lastChecked, new Date(today + "T12:00:00Z")).level : "unknown";
  return (
    <span
      className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-muted whitespace-nowrap"
      title={verifiedBy === "human" ? "Confirmed by a person" : "Links and program facts come from official pages"}
    >
      <span className={`size-2 rounded-full ${dot[level]}`} aria-hidden="true" />
      {labels[level]} {fmt(lastChecked)}
    </span>
  );
}
