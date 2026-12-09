import type { Metadata } from "next";
import type { ReactNode } from "react";
import Nav from "@/components/Nav";
import { COLOR, FONT_STACK } from "@/lib/theme";

export const metadata: Metadata = {
  title: "StockPilot — Tokenized Stock Research Agent",
  description:
    "Read-only research briefs for Coinbase tokenized stocks on Base: on-chain metrics, Chainlink NAV reference prices, and premium/discount analysis.",
  icons: { icon: "/logo-icon.png" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body
        style={{
          fontFamily: FONT_STACK,
          margin: 0,
          background: COLOR.bg,
          color: COLOR.text,
          WebkitFontSmoothing: "antialiased",
        }}
      >
        <Nav />
        {children}
      </body>
    </html>
  );
}
