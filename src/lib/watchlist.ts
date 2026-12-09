import type { ResearchBrief } from "./brief";

/**
 * Watchlist logic: pure list operations, brief summarization, deviation
 * alerting, and (de)serialization for browser storage.
 *
 * The watchlist is a local-only convenience. Entries remember the lookup
 * query, the data mode, and the optional market quote the user supplied, so
 * a refresh re-runs the exact same brief and the deviation stays comparable.
 * Nothing here touches the network or a wallet.
 */

/** Absolute premium/discount percentage at or above which an entry alerts. */
export const DEVIATION_ALERT_THRESHOLD_PCT = 5;

export const WATCHLIST_STORAGE_KEY = "stockpilot.watchlist.v1";

export type BriefMode = "live" | "recorded";

/** Compact, render-ready snapshot of a brief, stored with each entry. */
export interface BriefSummary {
  symbol: string;
  name: string;
  contractAddress: string;
  /** Chainlink NAV reference per token (USD), when published. */
  navPrice?: number;
  /** NAV restated per share, when published. */
  navPerShare?: number;
  /** Signed premium/discount percentage vs NAV, when a quote was supplied. */
  premiumPct?: number;
  premiumDirection?: "premium" | "discount" | "par";
  riskCount: number;
  /** ISO timestamp of the brief this summary came from. */
  generatedAt: string;
}

export interface WatchlistEntry {
  /** Lookup key as entered: a symbol ("ANTc") or a contract address. */
  query: string;
  mode: BriefMode;
  /** Optional market quote kept with the entry so refreshes recompute it. */
  marketPrice?: number;
  marketSource?: string;
  /** Latest brief summary; absent until the first successful refresh. */
  summary?: BriefSummary;
  /** ISO timestamp of when the entry was added. */
  addedAt: string;
}

/** Identity key for an entry: the trimmed, case-insensitive query. */
export function entryKey(query: string): string {
  return query.trim().toLowerCase();
}

export function hasEntry(list: WatchlistEntry[], query: string): boolean {
  const key = entryKey(query);
  return list.some((entry) => entryKey(entry.query) === key);
}

/**
 * Add an entry, or replace the existing one with the same key (so re-adding
 * a symbol with a new quote/mode updates it in place). New entries go first.
 * The input list is not mutated.
 */
export function addEntry(
  list: WatchlistEntry[],
  entry: WatchlistEntry,
): WatchlistEntry[] {
  const key = entryKey(entry.query);
  const rest = list.filter((existing) => entryKey(existing.query) !== key);
  const existing = list.find((candidate) => entryKey(candidate.query) === key);
  const merged: WatchlistEntry = existing
    ? { ...entry, addedAt: existing.addedAt, summary: entry.summary ?? existing.summary }
    : entry;
  return [merged, ...rest];
}

/** Remove the entry with the given query (case-insensitive). No-op if absent. */
export function removeEntry(
  list: WatchlistEntry[],
  query: string,
): WatchlistEntry[] {
  const key = entryKey(query);
  return list.filter((entry) => entryKey(entry.query) !== key);
}

/** Replace the stored summary of one entry after a refresh. */
export function updateEntrySummary(
  list: WatchlistEntry[],
  query: string,
  summary: BriefSummary,
): WatchlistEntry[] {
  const key = entryKey(query);
  return list.map((entry) =>
    entryKey(entry.query) === key ? { ...entry, summary } : entry,
  );
}

/** Extract the compact summary the watchlist renders from a full brief. */
export function summarizeBrief(brief: ResearchBrief): BriefSummary {
  return {
    symbol: brief.symbol,
    name: brief.name,
    contractAddress: brief.contractAddress,
    navPrice: brief.reference.navPrice,
    navPerShare: brief.reference.navPerShare,
    premiumPct: brief.premium?.pct,
    premiumDirection: brief.premium?.direction,
    riskCount: brief.risks.length,
    generatedAt: brief.generatedAt,
  };
}

/**
 * Deviation alert rule: the absolute premium/discount must reach the
 * threshold (default 5%). Missing or non-finite percentages never alert.
 */
export function isDeviationAlert(
  premiumPct: number | undefined,
  thresholdPct: number = DEVIATION_ALERT_THRESHOLD_PCT,
): boolean {
  if (premiumPct === undefined || !Number.isFinite(premiumPct)) return false;
  return Math.abs(premiumPct) >= thresholdPct;
}

/** Convenience: does this entry currently alert? */
export function entryAlerts(entry: WatchlistEntry): boolean {
  return isDeviationAlert(entry.summary?.premiumPct);
}

// --- storage ---------------------------------------------------------------

/** Minimal storage contract (satisfied by window.localStorage). */
export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function defaultStorage(): KeyValueStorage | undefined {
  try {
    const storage = (globalThis as { localStorage?: KeyValueStorage })
      .localStorage;
    return storage ?? undefined;
  } catch {
    return undefined;
  }
}

function isValidEntry(value: unknown): value is WatchlistEntry {
  if (typeof value !== "object" || value === null) return false;
  const entry = value as Record<string, unknown>;
  return (
    typeof entry.query === "string" &&
    entry.query.trim().length > 0 &&
    (entry.mode === "live" || entry.mode === "recorded") &&
    typeof entry.addedAt === "string"
  );
}

/**
 * Load the watchlist from storage. Any problem (no storage, corrupt JSON,
 * malformed entries) degrades to a filtered or empty list, never a throw.
 */
export function loadWatchlist(
  storage: KeyValueStorage | undefined = defaultStorage(),
): WatchlistEntry[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(WATCHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidEntry);
  } catch {
    return [];
  }
}

/** Persist the watchlist. Storage failures (quota, privacy mode) are ignored. */
export function saveWatchlist(
  list: WatchlistEntry[],
  storage: KeyValueStorage | undefined = defaultStorage(),
): void {
  if (!storage) return;
  try {
    storage.setItem(WATCHLIST_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // A watchlist that cannot persist is still usable for the session.
  }
}
