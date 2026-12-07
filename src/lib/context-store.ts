"use client";

import { useCallback, useSyncExternalStore } from "react";
import { UserContextSchema, type UserContext } from "@/legal/types";

/**
 * The user's situation (job location, stage, optional record category) is kept
 * only in this browser's localStorage. It is never sent anywhere except with a
 * question to /api/ask, where it is used to answer and then discarded.
 */
const KEY = "fairchance.context.v1";
const ONBOARDED_KEY = "fairchance.onboarded.v1";

export const DEFAULT_CONTEXT: UserContext = { jurisdiction: "unknown", stage: "unknown", role: "unknown" };

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cachedValue: UserContext = DEFAULT_CONTEXT;

function read(): UserContext {
  if (typeof window === "undefined") return DEFAULT_CONTEXT;
  const raw = window.localStorage.getItem(KEY);
  if (raw === cachedRaw) return cachedValue;
  cachedRaw = raw;
  try {
    cachedValue = raw ? UserContextSchema.parse(JSON.parse(raw)) : DEFAULT_CONTEXT;
  } catch {
    cachedValue = DEFAULT_CONTEXT;
  }
  return cachedValue;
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

export function saveContext(next: UserContext) {
  window.localStorage.setItem(KEY, JSON.stringify(next));
  window.localStorage.setItem(ONBOARDED_KEY, "1");
  listeners.forEach((l) => l());
}

export function clearContext() {
  window.localStorage.removeItem(KEY);
  window.localStorage.removeItem(ONBOARDED_KEY);
  listeners.forEach((l) => l());
}

export function useUserContext() {
  const ctx = useSyncExternalStore(subscribe, read, () => DEFAULT_CONTEXT);
  const update = useCallback((patch: Partial<UserContext>) => saveContext({ ...read(), ...patch }), []);
  return [ctx, update] as const;
}

export const JURISDICTION_LABEL: Record<UserContext["jurisdiction"], string> = {
  nyc: "New York City",
  nys_other: "New York State (outside NYC)",
  outside_ny: "Outside New York",
  unknown: "Location not set",
};

export const STAGE_LABEL: Record<UserContext["stage"], string> = {
  application: "Applying",
  interview: "Interviewing",
  conditional_offer: "Conditional offer",
  post_background_check: "Background check",
  denied: "Denied / offer withdrawn",
  current_employee: "Current employee",
  promotion_transfer: "Promotion or transfer",
  discipline_termination: "Discipline or firing",
  unknown: "Stage not set",
};
