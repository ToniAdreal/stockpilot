"use client";

import { useEffect, useRef, useState } from "react";
import { fetchBrief } from "@/lib/brief-client";
import { formatPct, formatTimestamp, formatUsd } from "@/lib/format";
import {
  entryAlerts,
  type WatchlistEntry,
} from "@/lib/watchlist";
import { useWatchlist } from "./useWatchlist";
import {
  COLOR,
  TABULAR,
  cardStyle,
  chipBaseStyle,
  ghostButtonStyle,
  grayChipStyle,
  inputStyle,
  primaryButtonStyle,
} from "@/lib/theme";

/**
 * Watchlist view: a local (browser-storage) list of tokens rendered as
 * rows in a single card, per the brand keyframe. Each entry re-runs its
 * brief on refresh and shows the latest summary; entries whose market
 * quote deviates from NAV by 5% or more carry the red deviation chip
 * (red is semantic only).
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
    return <p style={{ color: COLOR.secondary }}>Loading watchlist…</p>;
  }

  return (
    <div>
      <form
        onSubmit={onAdd}
        style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 24 }}
      >
        <input
          style={{ ...inputStyle, flex: "1 1 240px" }}
          placeholder="Add a symbol or contract address (starts in recorded mode)"
          value={newQuery}
          onChange={(event) => setNewQuery(event.target.value)}
          aria-label="New watchlist query"
        />
        <button type="submit" style={primaryButtonStyle}>
          Add to watchlist
        </button>
      </form>

      {watchlist.entries.length === 0 ? (
        <p style={{ color: COLOR.secondary, lineHeight: 1.7 }}>
          Your watchlist is empty. Add a token above, or build a brief on the
          lookup page and choose “Add to watchlist”. Entries are stored only
          in this browser. In recorded mode the demo sample covers ANTc, SANc,
          and RKTc.
        </p>
      ) : (
        <section style={{ ...cardStyle, padding: "4px 24px" }} aria-label="Watchlist entries">
          {watchlist.entries.map((entry, index) => {
            const alert = entryAlerts(entry);
            const summary = entry.summary;
            return (
              <div
                key={entry.query}
                style={{
                  padding: "18px 0",
                  borderTop: index === 0 ? undefined : `1px solid ${COLOR.border}`,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 14,
                    alignItems: "center",
                  }}
                >
                  <div style={{ minWidth: 150 }}>
                    <div style={{ fontSize: 20, fontWeight: 600 }}>
                      {summary ? summary.symbol : entry.query}
                    </div>
                    <div style={{ color: COLOR.tertiary, fontSize: 12, marginTop: 2 }}>
                      {summary ? summary.name : "No brief yet"}
                    </div>
                  </div>

                  <div style={{ fontSize: 16, ...TABULAR }}>
                    {summary ? (
                      summary.navPrice !== undefined ? (
                        <>NAV {formatUsd(summary.navPrice, 2)}</>
                      ) : (
                        <span style={{ color: COLOR.tertiary }}>NAV unavailable</span>
                      )
                    ) : (
                      <span style={{ color: COLOR.tertiary }}>—</span>
                    )}
                  </div>

                  <div
                    style={{
                      display: "flex",
                      gap: 8,
                      alignItems: "center",
                      marginLeft: "auto",
                      flexWrap: "wrap",
                    }}
                  >
                    {alert && summary && (
                      <span
                        style={{
                          ...chipBaseStyle,
                          background: COLOR.red,
                          color: COLOR.text,
                          fontWeight: 600,
                          fontSize: 13,
                          padding: "6px 12px",
                        }}
                      >
                        {formatPct(summary.premiumPct)} deviation
                      </span>
                    )}
                    {summary && (
                      <span style={{ ...grayChipStyle, fontSize: 13, padding: "6px 12px" }}>
                        {summary.riskCount} risk {summary.riskCount === 1 ? "flag" : "flags"}
                      </span>
                    )}
                    <button
                      type="button"
                      style={ghostButtonStyle}
                      onClick={() => void refresh(entry)}
                      disabled={refreshing[entry.query]}
                    >
                      {refreshing[entry.query] ? "Refreshing…" : "Refresh"}
                    </button>
                    <button
                      type="button"
                      style={ghostButtonStyle}
                      onClick={() => watchlist.remove(entry.query)}
                    >
                      Remove
                    </button>
                  </div>
                </div>

                <p style={{ color: COLOR.tertiary, fontSize: 13, margin: "10px 0 0" }}>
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
                      gap: 20,
                      fontSize: 14,
                      marginTop: 8,
                      color: COLOR.secondary,
                    }}
                  >
                    <span>
                      NAV/share:{" "}
                      <strong style={{ color: COLOR.text, ...TABULAR }}>
                        {formatUsd(summary.navPerShare, 2)}
                      </strong>
                    </span>
                    <span>
                      Deviation:{" "}
                      <strong
                        style={{
                          color: alert ? COLOR.red : COLOR.text,
                          ...TABULAR,
                        }}
                      >
                        {summary.premiumPct !== undefined
                          ? `${formatPct(summary.premiumPct)} (${summary.premiumDirection})`
                          : "not computed (no quote or no NAV)"}
                      </strong>
                    </span>
                  </div>
                ) : (
                  <p style={{ color: COLOR.secondary, margin: "8px 0 0", fontSize: 14 }}>
                    No brief yet. Use Refresh to generate one.
                  </p>
                )}

                {errors[entry.query] && (
                  <p role="alert" style={{ color: COLOR.red, lineHeight: 1.6, marginBottom: 0 }}>
                    {errors[entry.query]}
                  </p>
                )}
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}
