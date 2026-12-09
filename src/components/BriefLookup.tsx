"use client";

import { useState } from "react";
import { fetchBrief, IS_STATIC_EXPORT } from "@/lib/brief-client";
import type { MarketQuote, ResearchBrief } from "@/lib/brief";
import type { BriefMode } from "@/lib/watchlist";
import { summarizeBrief } from "@/lib/watchlist";
import BriefView from "./BriefView";
import { useWatchlist } from "./useWatchlist";
import {
  COLOR,
  cardStyle,
  chipBaseStyle,
  inputStyle,
  labelStyle,
  primaryButtonStyle,
} from "@/lib/theme";

const exampleChipStyle = {
  ...chipBaseStyle,
  background: "transparent",
  border: `1px solid ${COLOR.border}`,
  color: COLOR.secondary,
  fontFamily: "inherit",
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
        style={{ ...cardStyle, padding: "20px 24px 24px" }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "flex-end" }}>
          <div style={{ flex: "2 1 280px" }}>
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
          <div>
            <span style={labelStyle} id="sp-mode-label">
              Data mode
            </span>
            <div
              role="group"
              aria-labelledby="sp-mode-label"
              style={{
                display: "flex",
                background: COLOR.inset,
                border: `1px solid ${COLOR.border}`,
                borderRadius: 6,
                padding: 3,
                gap: 3,
              }}
            >
              {(
                [
                  { value: "live", label: "Live" },
                  { value: "recorded", label: "Recorded" },
                ] as const
              ).map((option) => {
                const selected = mode === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setMode(option.value)}
                    style={{
                      background: selected ? COLOR.blue : "transparent",
                      color: selected ? COLOR.text : COLOR.secondary,
                      border: "none",
                      borderRadius: 4,
                      padding: "7px 20px",
                      fontSize: 14,
                      fontWeight: selected ? 600 : 400,
                      fontFamily: "inherit",
                      cursor: "pointer",
                    }}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 16, marginTop: 16 }}>
          <div style={{ flex: "1 1 220px" }}>
            <label style={labelStyle} htmlFor="sp-market">
              Market price (USD, optional)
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
          <div style={{ flex: "1 1 220px" }}>
            <label style={labelStyle} htmlFor="sp-market-source">
              Quote source (optional)
            </label>
            <input
              id="sp-market-source"
              style={{ ...inputStyle, width: "100%", boxSizing: "border-box" }}
              placeholder="e.g. Demo quote (illustrative)"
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
            marginTop: 20,
          }}
        >
          <button type="submit" style={primaryButtonStyle} disabled={status.kind === "loading"}>
            {status.kind === "loading" ? "Building brief…" : "Build research brief"}
          </button>
          <span style={{ color: COLOR.tertiary, fontSize: 13, marginLeft: 8 }}>
            Recorded examples:
          </span>
          {["ANTc", "SANc", "RKTc"].map((symbol) => (
            <button key={symbol} type="button" style={exampleChipStyle} onClick={() => pickExample(symbol)}>
              {symbol}
            </button>
          ))}
        </div>

        <p style={{ color: COLOR.tertiary, fontSize: 13, lineHeight: 1.6, margin: "16px 0 0" }}>
          {mode === "recorded"
            ? "Recorded mode uses a snapshot of the public API captured on 2026-12-09 (ANTc, SANc, RKTc only). It is demo data, not live data."
            : "Live mode reads the public Coinbase Tokenized Stocks API. StockPilot never invents a market price: premium/discount appears only when you supply a quote and its source."}
        </p>
      </form>

      {status.kind === "error" && (
        <p
          role="alert"
          style={{
            border: `1px solid ${COLOR.red}`,
            background: COLOR.card,
            color: COLOR.text,
            borderRadius: 8,
            padding: "12px 16px",
            lineHeight: 1.6,
            marginTop: 24,
          }}
        >
          {status.message}
        </p>
      )}

      {doneBrief && status.kind === "done" && (
        <div>
          <BriefView brief={doneBrief} mode={status.mode} />
          <div style={{ marginTop: 24 }}>
            <button
              type="button"
              style={primaryButtonStyle}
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
        </div>
      )}
    </div>
  );
}
