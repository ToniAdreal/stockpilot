"use client";

import type { ResearchBrief } from "@/lib/brief";
import { formatNumber, formatPct, formatTimestamp, formatUsd } from "@/lib/format";
import { isDeviationAlert, type BriefMode } from "@/lib/watchlist";

const sectionStyle = {
  border: "1px solid #232a3a",
  borderRadius: 10,
  padding: "16px 18px",
  marginTop: 16,
  background: "#10141d",
} as const;

const labelStyle = {
  color: "#6b7688",
  fontSize: 12,
  textTransform: "uppercase",
  letterSpacing: 0.6,
} as const;

const valueStyle = { fontSize: 15, marginTop: 2 } as const;

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ minWidth: 180, flex: "1 1 180px" }}>
      <div style={labelStyle}>{label}</div>
      <div style={valueStyle}>{children}</div>
    </div>
  );
}

/**
 * Renders one research brief: on-chain metrics, NAV reference, optional
 * premium/discount (highlighted at the 5% deviation threshold), risk
 * flags, and source citations. `mode` labels where the data came from so
 * recorded demo data is never mistaken for live data.
 */
export default function BriefView({
  brief,
  mode,
}: {
  brief: ResearchBrief;
  mode: BriefMode;
}) {
  const deviation = brief.premium?.pct;
  const alert = isDeviationAlert(deviation);

  return (
    <article>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 8,
          alignItems: "center",
          marginTop: 20,
        }}
      >
        <h2 style={{ fontSize: 24, margin: 0 }}>
          {brief.symbol} — {brief.name}
        </h2>
        <span
          style={{
            fontSize: 12,
            borderRadius: 999,
            padding: "3px 10px",
            border: "1px solid #2b6cb0",
            color: "#90cdf4",
          }}
        >
          {mode === "live" ? "Live API data" : "Recorded demo data (snapshot, not live)"}
        </span>
        {alert && (
          <span
            style={{
              fontSize: 12,
              borderRadius: 999,
              padding: "3px 10px",
              background: "#742a2a",
              color: "#feb2b2",
              border: "1px solid #9b2c2c",
            }}
          >
            Deviation alert: {formatPct(deviation)} vs NAV (≥ 5%)
          </span>
        )}
      </div>
      <p style={{ color: "#6b7688", fontSize: 13, marginTop: 6 }}>
        Contract {brief.contractAddress} · Base (chain {brief.chainId}) ·
        generated {formatTimestamp(brief.generatedAt)}
      </p>

      <section style={sectionStyle}>
        <h3 style={{ marginTop: 0, fontSize: 16 }}>On-chain metrics</h3>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
          <Row label="Total supply (tokens)">
            {formatNumber(brief.onChain.totalSupplyTokens)}
          </Row>
          <Row label="Total supply (share equivalents)">
            {formatNumber(brief.onChain.totalSupplyShareEquivalents)}
          </Row>
          <Row label="Multiplier (tokens → shares)">
            {brief.onChain.multiplier}
          </Row>
          <Row label="Decimals">{brief.onChain.decimals}</Row>
          <Row label="ISIN">{brief.onChain.isin ?? "—"}</Row>
          <Row label="First mint">{brief.onChain.firstMintDate ?? "—"}</Row>
          <Row label="Paused features">
            {brief.onChain.pausedFeatures.length > 0
              ? brief.onChain.pausedFeatures.join(", ")
              : "None"}
          </Row>
        </div>
      </section>

      <section style={sectionStyle}>
        <h3 style={{ marginTop: 0, fontSize: 16 }}>NAV reference price</h3>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
          <Row label="NAV per token">{formatUsd(brief.reference.navPrice)}</Row>
          <Row label="NAV per share">{formatUsd(brief.reference.navPerShare)}</Row>
          <Row label="NAV updated">
            {formatTimestamp(brief.reference.navPriceUpdatedAt)}
          </Row>
          <Row label="Source">{brief.reference.source}</Row>
        </div>
        {brief.reference.navPrice === undefined && (
          <p style={{ color: "#aab3c2", marginBottom: 0 }}>
            No NAV is published for this token yet, so no premium/discount can
            be computed.
          </p>
        )}
      </section>

      <section style={sectionStyle}>
        <h3 style={{ marginTop: 0, fontSize: 16 }}>Premium / discount</h3>
        {brief.premium && brief.market ? (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
            <Row label="Market price (per token)">
              {formatUsd(brief.market.price)}
            </Row>
            <Row label="Market price (per share)">
              {formatUsd(brief.premium.marketPerShare)}
            </Row>
            <Row label="Deviation vs NAV">
              <span
                style={{
                  color: alert ? "#feb2b2" : "#e6e9ee",
                  fontWeight: alert ? 700 : 400,
                }}
              >
                {formatPct(brief.premium.pct)} ({brief.premium.direction})
              </span>
            </Row>
            <Row label="Quote source">{brief.market.source}</Row>
          </div>
        ) : (
          <p style={{ color: "#aab3c2", margin: 0 }}>
            Not computed. Add a market price (with its source) in the lookup
            form to compare it against the NAV reference.
          </p>
        )}
      </section>

      <section style={sectionStyle}>
        <h3 style={{ marginTop: 0, fontSize: 16 }}>
          Risk flags ({brief.risks.length})
        </h3>
        {brief.risks.length > 0 ? (
          <ul style={{ margin: 0, paddingLeft: 20, lineHeight: 1.7, color: "#e6e9ee" }}>
            {brief.risks.map((risk) => (
              <li key={risk}>{risk}</li>
            ))}
          </ul>
        ) : (
          <p style={{ color: "#aab3c2", margin: 0 }}>No risk flags raised.</p>
        )}
      </section>

      <section style={sectionStyle}>
        <h3 style={{ marginTop: 0, fontSize: 16 }}>Sources</h3>
        <ul style={{ margin: 0, paddingLeft: 20, lineHeight: 1.7 }}>
          {brief.sources.map((source) => (
            <li key={source.label}>
              {source.url ? (
                <a href={source.url} style={{ color: "#90cdf4" }}>
                  {source.label}
                </a>
              ) : (
                <span style={{ color: "#aab3c2" }}>{source.label}</span>
              )}
            </li>
          ))}
        </ul>
        <p style={{ color: "#6b7688", fontSize: 13, marginBottom: 0 }}>
          {brief.disclaimer}
        </p>
      </section>
    </article>
  );
}
