"use client";

import { useSyncExternalStore } from "react";

// The athlete's email-writer profile. Lives only in this browser (localStorage); never sent to VarsityOffer.

export type Profile = {
  first: string;
  last: string;
  gradYear: string;
  position: string;
  club: string;
  highSchool: string;
  hometown: string;
  gpa: string;
  video: string;
  schedule: string;
};

export const EMPTY_PROFILE: Profile = {
  first: "",
  last: "",
  gradYear: "",
  position: "",
  club: "",
  highSchool: "",
  hometown: "",
  gpa: "",
  video: "",
  schedule: "",
};

const KEY = "vo.profile.v1";
const listeners = new Set<() => void>();
let cacheRaw: string | null | undefined;
let cache: Profile = EMPTY_PROFILE;

function read(): Profile {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    return cache;
  }
  if (raw === cacheRaw) return cache;
  cacheRaw = raw;
  try {
    cache = raw ? { ...EMPTY_PROFILE, ...JSON.parse(raw) } : EMPTY_PROFILE;
  } catch {
    cache = EMPTY_PROFILE;
  }
  return cache;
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

export function useProfile(): Profile | null {
  return useSyncExternalStore(subscribe, read, () => null);
}

export function saveProfile(patch: Partial<Profile>) {
  const next = { ...read(), ...patch };
  const raw = JSON.stringify(next);
  try {
    window.localStorage.setItem(KEY, raw);
  } catch {
    // storage blocked: keep in memory for this visit
  }
  cacheRaw = raw;
  cache = next;
  listeners.forEach((l) => l());
}

export function clearProfile() {
  try {
    window.localStorage.removeItem(KEY);
  } catch {}
  cacheRaw = null;
  cache = EMPTY_PROFILE;
  listeners.forEach((l) => l());
}
