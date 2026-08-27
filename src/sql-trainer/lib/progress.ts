"use client";

import { useCallback, useSyncExternalStore } from "react";

const KEY = "meta-sql-trainer:v1";

export interface Progress {
  /** drill id -> "solved" | "seen" */
  drills: Record<string, "solved" | "seen">;
  /** fundamentals module id -> true when marked as reviewed */
  modules: Record<string, boolean>;
  /** case id -> self-scored rubric, 1..4 per dimension */
  cases: Record<string, { scores: Record<string, number>; notes: string; doneAt: string }>;
  /** flashcard id -> confidence bucket 0 (again) .. 2 (easy) */
  cards: Record<string, number>;
}

const EMPTY: Progress = { drills: {}, modules: {}, cases: {}, cards: {} };

function read(): Progress {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    return { ...EMPTY, ...(JSON.parse(raw) as Partial<Progress>) };
  } catch {
    return EMPTY;
  }
}

/**
 * localStorage-backed store shared by every mounted component. The cached
 * snapshot has to be reference-stable or useSyncExternalStore loops forever.
 */
let cache: Progress | null = null;
const listeners = new Set<() => void>();

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  return () => {
    listeners.delete(onChange);
  };
}

function getSnapshot(): Progress {
  if (cache === null) cache = read();
  return cache;
}

/** The page is statically prerendered, so hydration starts from an empty store. */
function getServerSnapshot(): Progress {
  return EMPTY;
}

function commit(next: Progress) {
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* private mode / quota - progress is a convenience, never a blocker */
  }
  listeners.forEach((l) => l());
}

export function useProgress() {
  const progress = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const update = useCallback((mutate: (p: Progress) => Progress) => {
    commit(mutate(getSnapshot()));
  }, []);

  const markDrill = useCallback(
    (id: string, state: "solved" | "seen") =>
      update((p) => ({
        ...p,
        // never downgrade a solved drill back to "seen"
        drills: p.drills[id] === "solved" ? p.drills : { ...p.drills, [id]: state },
      })),
    [update],
  );

  const toggleModule = useCallback(
    (id: string) => update((p) => ({ ...p, modules: { ...p.modules, [id]: !p.modules[id] } })),
    [update],
  );

  const saveCase = useCallback(
    (id: string, scores: Record<string, number>, notes: string) =>
      update((p) => ({
        ...p,
        cases: { ...p.cases, [id]: { scores, notes, doneAt: new Date().toISOString() } },
      })),
    [update],
  );

  const rateCard = useCallback(
    (id: string, bucket: number) => update((p) => ({ ...p, cards: { ...p.cards, [id]: bucket } })),
    [update],
  );

  const reset = useCallback(() => update(() => EMPTY), [update]);

  return { progress, markDrill, toggleModule, saveCase, rateCard, reset };
}
