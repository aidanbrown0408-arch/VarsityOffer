"use client";

import { useSyncExternalStore } from "react";

// "My list" lives only in this browser (localStorage). Nothing about the athlete is sent to our servers.
// When accounts arrive, this moves to Supabase behind parental consent.

export const STAGES = ["Saved", "Contacted", "Replied", "Camp", "Visit", "Offer", "Closed"] as const;
export type Stage = (typeof STAGES)[number];
export const TIERS = ["Reach", "Target", "Likely"] as const;
export type Tier = (typeof TIERS)[number];

export type ListEntry = {
  programId: string;
  tier: Tier | null;
  stage: Stage;
  followUp: string | null; // YYYY-MM-DD
  notes: string;
  // Typed in by the athlete from the school's official staff page. Stays on this device.
  coachName?: string;
  coachEmail?: string;
  addedAt: string;
  updatedAt: string;
};

const KEY = "vo.mylist.v1";
const listeners = new Set<() => void>();
let cacheRaw: string | null = null;
let cacheParsed: ListEntry[] = [];
const EMPTY: ListEntry[] = [];

function read(): ListEntry[] {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    return cacheParsed;
  }
  if (raw === cacheRaw) return cacheParsed;
  cacheRaw = raw;
  try {
    const v = raw ? JSON.parse(raw) : [];
    cacheParsed = Array.isArray(v) ? v : [];
  } catch {
    cacheParsed = [];
  }
  return cacheParsed;
}

function write(next: ListEntry[]) {
  const raw = JSON.stringify(next);
  try {
    window.localStorage.setItem(KEY, raw);
  } catch {
    // storage full or blocked: keep it in memory for this session
  }
  cacheRaw = raw;
  cacheParsed = next;
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => e.key === KEY && cb();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

/** Returns null during server render / before hydration. */
export function useMyList(): ListEntry[] | null {
  return useSyncExternalStore(subscribe, read, () => null as unknown as ListEntry[]) ?? null;
}

const now = () => new Date().toISOString();

export const myList = {
  add(programId: string) {
    const cur = read();
    if (cur.some((e) => e.programId === programId)) return;
    write([...cur, { programId, tier: null, stage: "Saved", followUp: null, notes: "", addedAt: now(), updatedAt: now() }]);
  },
  remove(programId: string) {
    write(read().filter((e) => e.programId !== programId));
  },
  update(programId: string, patch: Partial<Omit<ListEntry, "programId" | "addedAt">>) {
    write(read().map((e) => (e.programId === programId ? { ...e, ...patch, updatedAt: now() } : e)));
  },
  clear() {
    write(EMPTY);
  },
};
