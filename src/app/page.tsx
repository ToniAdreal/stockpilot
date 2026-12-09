import BriefLookup from "@/components/BriefLookup";

export default function HomePage() {
  return (
    <main style={{ maxWidth: 900, margin: "0 auto", padding: "36px 24px 56px" }}>
      <h1 style={{ fontSize: 32, marginBottom: 8 }}>Research briefs for tokenized stocks</h1>
      <p style={{ fontSize: 16, lineHeight: 1.6, color: "#aab3c2", marginTop: 0 }}>
        StockPilot is a read-only research agent for Coinbase tokenized stocks
        on Base. Give it a token symbol or contract address and it builds a
        structured brief: on-chain supply and multiplier, the Chainlink NAV
        reference price, and — when you supply a market quote — the premium or
        discount against that reference. It never trades, never touches a
        wallet, and never invents a price.
      </p>

      <BriefLookup />

      <h2 style={{ fontSize: 20, marginTop: 40 }}>How it works</h2>
      <ul style={{ lineHeight: 1.9, color: "#aab3c2" }}>
        <li>
          Data comes from the public, key-less Coinbase Tokenized Stocks API
          (contract address, supply, multiplier, paused features, NAV).
        </li>
        <li>
          Supply is reported in token units and in share equivalents
          (tokens × multiplier), because a token is not always one share.
        </li>
        <li>
          Every brief cites its sources and flags stale NAV values, paused
          features, missing reference prices, and deviations of 5% or more.
        </li>
        <li>
          Pin tokens to the watchlist to track their latest brief summary and
          deviation status. The list lives only in your browser.
        </li>
      </ul>

      <p style={{ marginTop: 32, fontSize: 13, color: "#6b7688" }}>
        Research information only, not financial advice. NAV is a
        Chainlink-based reference value, not a live bid/ask or execution
        price. Recorded mode is a labeled snapshot of the API captured on
        2026-12-09, not live data.
      </p>
    </main>
  );
}
