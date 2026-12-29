import { useSyncExternalStore } from 'react';

/** The stops on the hunt. They only count in this order. */
const stops = ['ticket', 'notes', 'tune', 'film', 'riddle'] as const;
export type Stop = (typeof stops)[number];
type Progress = { found: readonly Stop[] };

const STORAGE_KEY = 'hunt';
const NONE: Progress = { found: [] };

const listeners = new Set<() => void>();
let progress: Progress | undefined;

function load(): Progress {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    // Anything after a gap was found out of order, so it doesn't count.
    const gap = stops.findIndex((stop) => !saved?.found?.includes(stop));
    return { found: gap === -1 ? stops : stops.slice(0, gap) };
  } catch {
    return NONE;
  }
}

const read = () => (progress ??= load());

function save(next: Progress) {
  progress = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage can be blocked. Progress still counts for this visit.
  }
  for (const listener of listeners) listener();
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useHunt = () => useSyncExternalStore(subscribe, read, () => NONE);

/** Does nothing unless this is the very next stop. */
export function markFound(stop: Stop) {
  const { found } = read();
  if (stops[found.length] === stop) save({ found: [...found, stop] });
}

export const resetHunt = () => save(NONE);
