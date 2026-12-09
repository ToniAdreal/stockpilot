import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "StockPilot — Tokenized Stock Research Agent",
  description:
    "Read-only research briefs for Coinbase tokenized stocks on Base: on-chain metrics, Chainlink NAV reference prices, and premium/discount analysis.",
};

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
        {children}
      </body>
    </html>
  );
}
