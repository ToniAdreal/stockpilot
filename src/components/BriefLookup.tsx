"use client";

import { useState } from "react";
import { fetchBrief, IS_STATIC_EXPORT } from "@/lib/brief-client";
import type { MarketQuote, ResearchBrief } from "@/lib/brief";
import type { BriefMode } from "@/lib/watchlist";
import { summarizeBrief } from "@/lib/watchlist";
import BriefView from "./BriefView";
import { useWatchlist } from "./useWatchlist";

const inputStyle = {
  background: "#10141d",
  border: "1px solid #232a3a",
  borderRadius: 8,
  color: "#e6e9ee",
  padding: "9px 12px",
  fontSize: 14,
} as const;

const labelStyle = {
  display: "block",
  fontSize: 12,
  color: "#6b7688",
  textTransform: "uppercase",
  letterSpacing: 0.6,
  marginBottom: 6,
} as const;

const buttonStyle = {
  background: "#2b6cb0",
  color: "#fff",
  border: "none",
  borderRadius: 8,
  padding: "10px 18px",
  fontSize: 14,
  cursor: "pointer",
} as const;

const chipStyle = {
  background: "#161b26",
  border: "1px solid #232a3a",
  borderRadius: 999,
  color: "#aab3c2",
  padding: "4px 12px",
  fontSize: 13,
  cursor: "pointer",
} as const;

type Status =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "done"; brief: ResearchBrief; mode: BriefMode };

/**
 * Brief lookup form: symbol or contract address, live/recorded mode, and
 * an optional sourced market quote. On success it renders the brief and
 * offers to pin it to the watchlist (with its summary attached).
 */
export default function BriefLookup() {
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<BriefMode>(
    IS_STATIC_EXPORT ? "recorded" : "live",
  );
  const [marketPrice, setMarketPrice] = useState("");
  const [marketSource, setMarketSource] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const watchlist = useWatchlist();

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      setStatus({ kind: "error", message: "Enter a token symbol or contract address first." });
      return;
    }

    let marketQuote: MarketQuote | undefined;
    if (marketPrice.trim() !== "") {
      const price = Number(marketPrice);
      if (!Number.isFinite(price) || price < 0) {
        setStatus({
          kind: "error",
          message: `Market price must be a non-negative number, got "${marketPrice}".`,
        });
        return;
      }
      marketQuote = {
        price,
        source: marketSource.trim() || "manual input (lookup form)",
      };
    }

    setStatus({ kind: "loading" });
    try {
      const brief = await fetchBrief({ query: trimmed, mode, marketQuote });
      setStatus({ kind: "done", brief, mode });
    } catch (err) {
      setStatus({
        kind: "error",
        message: err instanceof Error ? err.message : String(err),
      });
    }
  }

  function pickExample(symbol: string) {
    setQuery(symbol);
    setMode("recorded");
    setStatus({ kind: "idle" });
  }

  const doneBrief = status.kind === "done" ? status.brief : null;

  return (
    <div>
      <form
        onSubmit={onSubmit}
        style={{
          border: "1px solid #232a3a",
          borderRadius: 10,
          padding: "18px",
          background: "#10141d",
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
          <div style={{ flex: "2 1 260px" }}>
            <label style={labelStyle} htmlFor="sp-query">
              Symbol or contract address
            </label>
            <input
              id="sp-query"
              style={{ ...inputStyle, width: "100%", boxSizing: "border-box" }}
              placeholder="ANTc, ANT, or 0xb200…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <div style={{ flex: "1 1 150px" }}>
            <label style={labelStyle} htmlFor="sp-mode">
              Data mode
            </label>
            <select
              id="sp-mode"
              style={{ ...inputStyle, width: "100%", boxSizing: "border-box" }}
              value={mode}
              onChange={(event) => setMode(event.target.value as BriefMode)}
            >
              <option value="live">Live (Coinbase API)</option>
              <option value="recorded">Recorded (demo snapshot)</option>
            </select>
          </div>
          <div style={{ flex: "1 1 150px" }}>
            <label style={labelStyle} htmlFor="sp-market">
              Market price, USD (optional)
            </label>
            <input
              id="sp-market"
              style={{ ...inputStyle, width: "100%", boxSizing: "border-box" }}
              placeholder="e.g. 127.69"
              inputMode="decimal"
              value={marketPrice}
              onChange={(event) => setMarketPrice(event.target.value)}
            />
          </div>
          <div style={{ flex: "1 1 180px" }}>
            <label style={labelStyle} htmlFor="sp-market-source">
              Quote source (optional)
            </label>
            <input
              id="sp-market-source"
              style={{ ...inputStyle, width: "100%", boxSizing: "border-box" }}
              placeholder="e.g. manual input"
              value={marketSource}
              onChange={(event) => setMarketSource(event.target.value)}
            />
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 10,
            alignItems: "center",
            marginTop: 16,
          }}
        >
          <button type="submit" style={buttonStyle} disabled={status.kind === "loading"}>
            {status.kind === "loading" ? "Building brief…" : "Build research brief"}
          </button>
          <span style={{ color: "#6b7688", fontSize: 13 }}>Recorded examples:</span>
          {["ANTc", "SANc", "RKTc"].map((symbol) => (
            <button key={symbol} type="button" style={chipStyle} onClick={() => pickExample(symbol)}>
              {symbol}
            </button>
          ))}
        </div>

        <p style={{ color: "#6b7688", fontSize: 13, marginBottom: 0 }}>
          {mode === "recorded"
            ? "Recorded mode uses a snapshot of the public API captured on 2026-12-09 (ANTc, SANc, RKTc only). It is demo data, not live data."
            : "Live mode reads the public Coinbase Tokenized Stocks API. StockPilot never invents a market price: premium/discount appears only when you supply a quote and its source."}
        </p>
      </form>

      {status.kind === "error" && (
        <p
          role="alert"
          style={{
            border: "1px solid #9b2c2c",
            background: "#2a1616",
            color: "#feb2b2",
            borderRadius: 8,
            padding: "12px 14px",
            lineHeight: 1.6,
          }}
        >
          {status.message}
        </p>
      )}

      {doneBrief && status.kind === "done" && (
        <div>
          <div style={{ marginTop: 16 }}>
            <button
              type="button"
              style={buttonStyle}
              onClick={() =>
                watchlist.add({
                  query: doneBrief.symbol,
                  mode: status.mode,
                  marketPrice: doneBrief.market?.price,
                  marketSource: doneBrief.market?.source,
                  summary: summarizeBrief(doneBrief),
                })
              }
            >
              {watchlist.contains(doneBrief.symbol)
                ? "Update in watchlist"
                : "Add to watchlist"}
            </button>
          </div>
          <BriefView brief={doneBrief} mode={status.mode} />
        </div>
      )}
    </div>
  );
}
