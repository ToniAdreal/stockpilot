import { describe, expect, it } from "vitest";
import { generateBrief } from "@/lib/brief";
import { createRecordedClient } from "@/lib/recorded-client";
import {
  addEntry,
  entryAlerts,
  entryKey,
  hasEntry,
  isDeviationAlert,
  loadWatchlist,
  removeEntry,
  saveWatchlist,
  summarizeBrief,
  updateEntrySummary,
  WATCHLIST_STORAGE_KEY,
  type KeyValueStorage,
  type WatchlistEntry,
} from "@/lib/watchlist";

function entry(partial: Partial<WatchlistEntry> = {}): WatchlistEntry {
  return {
    query: "ANTc",
    mode: "recorded",
    addedAt: "2026-12-09T10:00:00.000Z",
    ...partial,
  };
}

class FakeStorage implements KeyValueStorage {
  private map = new Map<string, string>();
  getItem(key: string): string | null {
    return this.map.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.map.set(key, value);
  }
}

describe("entryKey / hasEntry", () => {
  it("normalizes case and whitespace", () => {
    expect(entryKey("  ANTc ")).toBe("antc");
    expect(entryKey("0xB20000000000000000000016E38FD364D271BA28")).toBe(
      "0xb20000000000000000000016e38fd364d271ba28",
    );
  });

  it("finds entries case-insensitively", () => {
    const list = [entry()];
    expect(hasEntry(list, "antc")).toBe(true);
    expect(hasEntry(list, "SANc")).toBe(false);
  });
});

describe("addEntry", () => {
  it("prepends a new entry without mutating the input list", () => {
    const list = [entry({ query: "SANc" })];
    const next = addEntry(list, entry({ query: "RKTc" }));
    expect(next.map((e) => e.query)).toEqual(["RKTc", "SANc"]);
    expect(list).toHaveLength(1);
  });

  it("replaces an existing entry with the same key instead of duplicating it", () => {
    const list = [entry({ mode: "recorded" })];
    const next = addEntry(list, entry({ query: "antc", mode: "live" }));
    expect(next).toHaveLength(1);
    expect(next[0].mode).toBe("live");
    // The original addedAt survives an update.
    expect(next[0].addedAt).toBe("2026-12-09T10:00:00.000Z");
  });

  it("keeps the previous summary when the update carries none", () => {
    const summary = {
      symbol: "ANTc",
      name: "Anthropic, PBC",
      contractAddress: "0xb20000000000000000000016e38FD364d271Ba28",
      riskCount: 1,
      generatedAt: "2026-12-09T10:00:00.000Z",
    };
    const list = [entry({ summary })];
    const next = addEntry(list, entry({ query: "ANTc", mode: "live" }));
    expect(next[0].summary).toEqual(summary);
  });
});

describe("removeEntry", () => {
  it("removes case-insensitively and ignores unknown queries", () => {
    const list = [entry(), entry({ query: "SANc" })];
    expect(removeEntry(list, "antc").map((e) => e.query)).toEqual(["SANc"]);
    expect(removeEntry(list, "NOPE")).toHaveLength(2);
  });
});

describe("updateEntrySummary", () => {
  it("sets the summary only on the matching entry", () => {
    const summary = {
      symbol: "ANTc",
      name: "Anthropic, PBC",
      contractAddress: "0xb20000000000000000000016e38FD364d271Ba28",
      riskCount: 0,
      generatedAt: "2026-12-09T11:00:00.000Z",
    };
    const list = [entry(), entry({ query: "SANc" })];
    const next = updateEntrySummary(list, "antc", summary);
    expect(next[0].summary).toEqual(summary);
    expect(next[1].summary).toBeUndefined();
  });
});

describe("isDeviationAlert", () => {
  it("alerts at and above the 5% threshold, in both directions", () => {
    expect(isDeviationAlert(5)).toBe(true);
    expect(isDeviationAlert(-5)).toBe(true);
    expect(isDeviationAlert(12.34)).toBe(true);
    expect(isDeviationAlert(-7.5)).toBe(true);
  });

  it("does not alert below the threshold or without a percentage", () => {
    expect(isDeviationAlert(4.99)).toBe(false);
    expect(isDeviationAlert(-4.99)).toBe(false);
    expect(isDeviationAlert(0)).toBe(false);
    expect(isDeviationAlert(undefined)).toBe(false);
    expect(isDeviationAlert(Number.NaN)).toBe(false);
  });

  it("honors a custom threshold", () => {
    expect(isDeviationAlert(3, 2)).toBe(true);
    expect(isDeviationAlert(3, 10)).toBe(false);
  });
});

describe("summarizeBrief (recorded engine, offline)", () => {
  const now = new Date("2026-12-09T14:00:00Z");

  it("captures NAV and the premium of a brief with a sourced quote", async () => {
    const brief = await generateBrief(createRecordedClient(), "ANTc", {
      now,
      marketQuote: { price: 127.6935, source: "test fixture" },
    });
    const summary = summarizeBrief(brief);
    expect(summary.symbol).toBe("ANTc");
    expect(summary.navPrice).toBeCloseTo(116.085, 6);
    expect(summary.premiumPct).toBeCloseTo(10, 6);
    expect(summary.premiumDirection).toBe("premium");
    expect(summary.riskCount).toBeGreaterThanOrEqual(1);
    // +10% is over the alert threshold.
    expect(entryAlerts(entry({ summary }))).toBe(true);
  });

  it("leaves the premium undefined when no quote was supplied", async () => {
    const brief = await generateBrief(createRecordedClient(), "SANc", { now });
    const summary = summarizeBrief(brief);
    expect(summary.navPrice).toBeUndefined();
    expect(summary.premiumPct).toBeUndefined();
    expect(entryAlerts(entry({ summary }))).toBe(false);
  });
});

describe("storage round-trip", () => {
  it("saves and loads entries through the storage contract", () => {
    const storage = new FakeStorage();
    const list = [
      entry(),
      entry({ query: "SANc", mode: "live", marketPrice: 12.5, marketSource: "manual" }),
    ];
    saveWatchlist(list, storage);
    expect(storage.getItem(WATCHLIST_STORAGE_KEY)).toContain("SANc");
    expect(loadWatchlist(storage)).toEqual(list);
  });

  it("degrades to an empty list on corrupt or malformed data", () => {
    const storage = new FakeStorage();
    storage.setItem(WATCHLIST_STORAGE_KEY, "{not json");
    expect(loadWatchlist(storage)).toEqual([]);
    storage.setItem(
      WATCHLIST_STORAGE_KEY,
      JSON.stringify([{ query: 42 }, entry({ query: "RKTc" }), null]),
    );
    expect(loadWatchlist(storage).map((e) => e.query)).toEqual(["RKTc"]);
  });

  it("returns an empty list when no storage is available", () => {
    expect(loadWatchlist(undefined)).toEqual([]);
    expect(() => saveWatchlist([entry()], undefined)).not.toThrow();
  });
});
