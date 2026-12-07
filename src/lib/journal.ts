"use client";

import { useSyncExternalStore } from "react";
import { z } from "zod";

/**
 * Incident Journal. Default storage is this device only (localStorage): nothing
 * leaves the browser. When Supabase is configured and the user signs in, entries
 * are stored in Postgres protected by Row Level Security (see supabase/migrations).
 * The journal never draws legal conclusions from what is written in it.
 */
export const JOURNAL_STAGES = [
  { value: "application", label: "Application" },
  { value: "interview", label: "Interview" },
  { value: "conditional_offer", label: "Conditional offer" },
  { value: "background_check", label: "Background check" },
  { value: "denied", label: "Denied / offer withdrawn" },
  { value: "current_employment", label: "Current employment" },
  { value: "discipline_termination", label: "Discipline or firing" },
  { value: "other", label: "Other" },
] as const;

export const IncidentSchema = z.object({
  id: z.string(),
  occurredAt: z.string().nullable(),
  employerName: z.string().max(200).nullable(),
  jobTitle: z.string().max(200).nullable(),
  stage: z.enum(JOURNAL_STAGES.map((s) => s.value) as [string, ...string[]]),
  whatWasAsked: z.string().max(5000),
  notes: z.string().max(10000),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type Incident = z.infer<typeof IncidentSchema>;
export type IncidentInput = Omit<Incident, "id" | "createdAt" | "updatedAt">;

const KEY = "fairchance.journal.v1";
const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cached: Incident[] = [];
const EMPTY: Incident[] = [];

function readAll(): Incident[] {
  if (typeof window === "undefined") return EMPTY;
  const raw = window.localStorage.getItem(KEY);
  if (raw === cachedRaw) return cached;
  cachedRaw = raw;
  try {
    cached = raw ? z.array(IncidentSchema).parse(JSON.parse(raw)) : [];
  } catch {
    cached = [];
  }
  return cached;
}

function writeAll(items: Incident[]) {
  window.localStorage.setItem(KEY, JSON.stringify(items));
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

export function useLocalJournal() {
  return useSyncExternalStore(subscribe, readAll, () => EMPTY);
}

export const localJournal = {
  list: () => [...readAll()].sort((a, b) => (b.occurredAt ?? b.createdAt).localeCompare(a.occurredAt ?? a.createdAt)),
  get: (id: string) => readAll().find((i) => i.id === id),
  create(input: IncidentInput): Incident {
    const now = new Date().toISOString();
    const item = IncidentSchema.parse({ ...input, id: crypto.randomUUID(), createdAt: now, updatedAt: now });
    writeAll([...readAll(), item]);
    return item;
  },
  update(id: string, input: IncidentInput) {
    writeAll(readAll().map((i) => (i.id === id ? IncidentSchema.parse({ ...i, ...input, updatedAt: new Date().toISOString() }) : i)));
  },
  remove(id: string) {
    writeAll(readAll().filter((i) => i.id !== id));
  },
  clear() {
    window.localStorage.removeItem(KEY);
    listeners.forEach((l) => l());
  },
};
