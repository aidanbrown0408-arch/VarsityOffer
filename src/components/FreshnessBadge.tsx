"use client";

import { useSyncExternalStore } from "react";
import { freshness } from "@/lib/types";

const styles = {
  fresh: "bg-green-100 text-green-900",
  check: "bg-amber-100 text-amber-900",
  stale: "bg-red-100 text-red-900",
  unknown: "bg-blue-soft",
} as const;
const labels = { fresh: "Fresh", check: "Check soon", stale: "Stale", unknown: "Last" } as const;

// Today's date is read in the browser only, so prerendered pages never bake in a stale "Fresh".
const noop = () => () => {};
const todayISO = () => new Date().toISOString().slice(0, 10);

export function FreshnessBadge({ lastChecked, verifiedBy }: { lastChecked: string; verifiedBy: "machine" | "human" }) {
  const today = useSyncExternalStore(noop, todayISO, () => null);
  const level = today ? freshness(lastChecked, new Date(today + "T12:00:00Z")).level : "unknown";
  return (
    <span
      className={`text-[13px] font-semibold px-2.5 py-0.5 rounded-full whitespace-nowrap ${styles[level]}`}
      title={verifiedBy === "human" ? "Confirmed by a person" : "Read from the official page; not yet confirmed by a person"}
    >
      {labels[level]} · checked {lastChecked}
      {verifiedBy === "human" ? " ✓" : ""}
    </span>
  );
}
