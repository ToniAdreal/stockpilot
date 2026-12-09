"use client";

import { useEffect, useRef, useState } from "react";
import { fetchBrief } from "@/lib/brief-client";
import { formatPct, formatTimestamp, formatUsd } from "@/lib/format";
import {
  entryAlerts,
  type WatchlistEntry,
} from "@/lib/watchlist";
import { useWatchlist } from "./useWatchlist";

const buttonStyle = {
  background: "#161b26",
  border: "1px solid #232a3a",
  borderRadius: 8,
  color: "#e6e9ee",
  padding: "7px 12px",
  fontSize: 13,
  cursor: "pointer",
} as const;

const inputStyle = {
  background: "#10141d",
  border: "1px solid #232a3a",
  borderRadius: 8,
  color: "#e6e9ee",
  padding: "9px 12px",
  fontSize: 14,
} as const;

/**
 * Watchlist view: a local (browser-storage) list of tokens. Each entry
 * re-runs its brief on refresh and shows the latest summary; entries whose
 * market quote deviates from NAV by 5% or more are highlighted.
 */
export default function Watchlist() {
  const watchlist = useWatchlist();
  const [newQuery, setNewQuery] = useState("");
  const [refreshing, setRefreshing] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const autoRefreshed = useRef(false);

  async function refresh(entry: WatchlistEntry) {
    setRefreshing((prev) => ({ ...prev, [entry.query]: true }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next[entry.query];
      return next;
    });
    try {
      const brief = await fetchBrief({
        query: entry.query,
        mode: entry.mode,
        marketQuote:
          entry.marketPrice !== undefined
            ? {
                price: entry.marketPrice,
                source: entry.marketSource ?? "watchlist entry",
              }
            : undefined,
      });
      watchlist.recordBrief(entry.query, brief);
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        [entry.query]: err instanceof Error ? err.message : String(err),
      }));
    } finally {
      setRefreshing((prev) => ({ ...prev, [entry.query]: false }));
    }
  }

  // Refresh every entry once when the list first loads, so summaries are
  // current. Recorded entries resolve instantly and offline.
  useEffect(() => {
    if (!watchlist.loaded || autoRefreshed.current) return;
    autoRefreshed.current = true;
    for (const entry of watchlist.entries) {
      void refresh(entry);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watchlist.loaded]);

  function onAdd(event: React.FormEvent) {
    event.preventDefault();
    const query = newQuery.trim();
    if (!query) return;
    watchlist.add({ query, mode: "recorded" });
    setNewQuery("");
  }

  if (!watchlist.loaded) {
    return <p style={{ color: "#aab3c2" }}>Loading watchlist…</p>;
  }

  return (
    <div>
      <form
        onSubmit={onAdd}
        style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 18 }}
      >
        <input
          style={{ ...inputStyle, flex: "1 1 240px" }}
          placeholder="Add a symbol or contract address (starts in recorded mode)"
          value={newQuery}
          onChange={(event) => setNewQuery(event.target.value)}
          aria-label="New watchlist query"
        />
        <button type="submit" style={{ ...buttonStyle, background: "#2b6cb0", border: "none", color: "#fff" }}>
          Add to watchlist
        </button>
      </form>

      {watchlist.entries.length === 0 ? (
        <p style={{ color: "#aab3c2", lineHeight: 1.7 }}>
          Your watchlist is empty. Add a token above, or build a brief on the
          lookup page and choose “Add to watchlist”. Entries are stored only
          in this browser. In recorded mode the demo sample covers ANTc, SANc,
          and RKTc.
        </p>
      ) : (
        <div style={{ display: "grid", gap: 14 }}>
          {watchlist.entries.map((entry) => {
            const alert = entryAlerts(entry);
            const summary = entry.summary;
            return (
              <section
                key={entry.query}
                style={{
                  border: alert ? "1px solid #9b2c2c" : "1px solid #232a3a",
                  background: alert ? "#1d1216" : "#10141d",
                  borderRadius: 10,
                  padding: "14px 16px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 10,
                    alignItems: "baseline",
                    justifyContent: "space-between",
                  }}
                >
                  <h3 style={{ margin: 0, fontSize: 17 }}>
                    {summary ? `${summary.symbol} — ${summary.name}` : entry.query}
                    {alert && (
                      <span
                        style={{
                          marginLeft: 10,
                          fontSize: 12,
                          borderRadius: 999,
                          padding: "3px 10px",
                          background: "#742a2a",
                          color: "#feb2b2",
                        }}
                      >
                        Deviation alert {formatPct(summary?.premiumPct)}
                      </span>
                    )}
                  </h3>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button
                      type="button"
                      style={buttonStyle}
                      onClick={() => void refresh(entry)}
                      disabled={refreshing[entry.query]}
                    >
                      {refreshing[entry.query] ? "Refreshing…" : "Refresh"}
                    </button>
                    <button
                      type="button"
                      style={buttonStyle}
                      onClick={() => watchlist.remove(entry.query)}
                    >
                      Remove
                    </button>
                  </div>
                </div>

                <p style={{ color: "#6b7688", fontSize: 13, margin: "6px 0" }}>
                  Mode: {entry.mode === "live" ? "Live API data" : "Recorded demo data"}
                  {entry.marketPrice !== undefined &&
                    ` · quote ${formatUsd(entry.marketPrice)} (${entry.marketSource ?? "watchlist entry"})`}
                  {summary && ` · brief generated ${formatTimestamp(summary.generatedAt)}`}
                </p>

                {summary ? (
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: 18,
                      fontSize: 14,
                    }}
                  >
                    <span>
                      NAV/token: <strong>{formatUsd(summary.navPrice)}</strong>
                    </span>
                    <span>
                      NAV/share: <strong>{formatUsd(summary.navPerShare)}</strong>
                    </span>
                    <span>
                      Deviation:{" "}
                      <strong style={{ color: alert ? "#feb2b2" : "#e6e9ee" }}>
                        {summary.premiumPct !== undefined
                          ? `${formatPct(summary.premiumPct)} (${summary.premiumDirection})`
                          : "not computed (no quote or no NAV)"}
                      </strong>
                    </span>
                    <span>
                      Risk flags: <strong>{summary.riskCount}</strong>
                    </span>
                  </div>
                ) : (
                  <p style={{ color: "#aab3c2", margin: 0 }}>
                    No brief yet. Use Refresh to generate one.
                  </p>
                )}

                {errors[entry.query] && (
                  <p role="alert" style={{ color: "#feb2b2", lineHeight: 1.6, marginBottom: 0 }}>
                    {errors[entry.query]}
                  </p>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
