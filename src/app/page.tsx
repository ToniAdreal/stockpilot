const codeStyle = {
  background: "#161b26",
  border: "1px solid #232a3a",
  borderRadius: 6,
  padding: "2px 6px",
  fontSize: 13,
} as const;

export default function HomePage() {
  return (
    <main style={{ maxWidth: 760, margin: "0 auto", padding: "48px 24px" }}>
      <h1 style={{ fontSize: 34, marginBottom: 8 }}>StockPilot</h1>
      <p style={{ fontSize: 17, lineHeight: 1.6, color: "#aab3c2" }}>
        A read-only research agent for Coinbase tokenized stocks on Base. Give
        it a token symbol or contract address and it builds a structured
        research brief: on-chain supply and multiplier, the Chainlink NAV
        reference price, and — when you supply a market quote — the
        premium or discount against that reference. It never trades, never
        touches a wallet, and never invents a price.
      </p>

      <h2 style={{ fontSize: 20, marginTop: 36 }}>Research brief API</h2>
      <p style={{ lineHeight: 1.7, color: "#aab3c2" }}>
        The data engine is live behind a JSON endpoint:
      </p>
      <ul style={{ lineHeight: 2, color: "#aab3c2" }}>
        <li>
          <code style={codeStyle}>GET /api/brief?query=ANTc</code> — brief for
          a symbol (a bare ticker like <code style={codeStyle}>ANT</code>{" "}
          works too)
        </li>
        <li>
          <code style={codeStyle}>
            GET /api/brief?query=0xb200…&amp;market=127.69&amp;marketSource=…
          </code>{" "}
          — add a sourced market quote to compute premium/discount
        </li>
        <li>
          <code style={codeStyle}>GET /api/brief?query=RKTc&amp;source=recorded</code>{" "}
          — offline mode backed by a recorded API sample
        </li>
      </ul>

      <h2 style={{ fontSize: 20, marginTop: 36 }}>How it works</h2>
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
          features, missing reference prices, and large deviations.
        </li>
      </ul>

      <p style={{ marginTop: 36, fontSize: 13, color: "#6b7688" }}>
        Research information only, not financial advice. NAV is a
        Chainlink-based reference value, not a live bid/ask or execution price.
        Web UI with watchlist and deviation alerts is the next build block.
      </p>
    </main>
  );
}
