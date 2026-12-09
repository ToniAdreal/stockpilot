"use client";

import { useCallback, useEffect, useState } from "react";
import {
  addEntry,
  hasEntry,
  loadWatchlist,
  removeEntry,
  saveWatchlist,
  summarizeBrief,
  updateEntrySummary,
  type WatchlistEntry,
} from "@/lib/watchlist";
import type { ResearchBrief } from "@/lib/brief";

/**
 * React state for the watchlist, persisted to localStorage via the pure
 * helpers in lib/watchlist. Loads after mount (storage is browser-only).
 * All mutations go through a functional state update so concurrent
 * refreshes of different entries compose instead of overwriting.
 */
export function useWatchlist() {
  const [entries, setEntries] = useState<WatchlistEntry[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setEntries(loadWatchlist());
    setLoaded(true);
  }, []);

  const update = useCallback(
    (fn: (list: WatchlistEntry[]) => WatchlistEntry[]) => {
      setEntries((prev) => {
        const next = fn(prev);
        saveWatchlist(next);
        return next;
      });
    },
    [],
  );

  const add = useCallback(
    (entry: Omit<WatchlistEntry, "addedAt">) => {
      update((list) =>
        addEntry(list, { ...entry, addedAt: new Date().toISOString() }),
      );
    },
    [update],
  );

  const remove = useCallback(
    (query: string) => {
      update((list) => removeEntry(list, query));
    },
    [update],
  );

  const recordBrief = useCallback(
    (query: string, brief: ResearchBrief) => {
      const summary = summarizeBrief(brief);
      update((list) => updateEntrySummary(list, query, summary));
    },
    [update],
  );

  const contains = useCallback(
    (query: string) => hasEntry(entries, query),
    [entries],
  );

  return { entries, loaded, add, remove, recordBrief, contains };
}
