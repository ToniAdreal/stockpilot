import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";

export const metadata: Metadata = {
  title: "StockPilot — Tokenized Stock Research Agent",
  description:
    "Read-only research briefs for Coinbase tokenized stocks on Base: on-chain metrics, Chainlink NAV reference prices, and premium/discount analysis.",
};

const navLinkStyle = {
  color: "#aab3c2",
  textDecoration: "none",
  fontSize: 14,
} as const;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body
        style={{
          fontFamily:
            "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
          margin: 0,
          background: "#0b0e14",
          color: "#e6e9ee",
        }}
      >
        <header
          style={{
            borderBottom: "1px solid #232a3a",
            padding: "14px 24px",
            display: "flex",
            gap: 24,
            alignItems: "baseline",
            flexWrap: "wrap",
          }}
        >
          <Link
            href="/"
            style={{ color: "#e6e9ee", textDecoration: "none", fontWeight: 700, fontSize: 17 }}
          >
            StockPilot
          </Link>
          <nav style={{ display: "flex", gap: 18 }}>
            <Link href="/" style={navLinkStyle}>
              Brief lookup
            </Link>
            <Link href="/watchlist" style={navLinkStyle}>
              Watchlist
            </Link>
          </nav>
          <span style={{ color: "#6b7688", fontSize: 12, marginLeft: "auto" }}>
            Read-only research · no wallet · no trading
          </span>
        </header>
        {children}
      </body>
    </html>
  );
}
