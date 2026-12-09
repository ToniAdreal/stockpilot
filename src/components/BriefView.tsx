"use client";

import type { ResearchBrief } from "@/lib/brief";
import { formatNumber, formatPct, formatTimestamp, formatUsd } from "@/lib/format";
import { isDeviationAlert, type BriefMode } from "@/lib/watchlist";
import {
  COLOR,
  TABULAR,
  cardStyle,
  chipBaseStyle,
  grayChipStyle,
  hairlineRowStyle,
  sectionHeadingStyle,
} from "@/lib/theme";

/** Two-decimal tabular figure, as used by the large metrics card. */
function fmt2(value: number | undefined): string {
  if (value === undefined || !Number.isFinite(value)) return "—";
  return value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ minWidth: 170, flex: "1 1 170px" }}>
      <div
        style={{
          color: COLOR.tertiary,
          fontSize: 11,
          fontWeight: 500,
          letterSpacing: 0.6,
          textTransform: "uppercase",
          marginBottom: 4,
        }}
      >
        {label}
      </div>
      <div style={{ fontSize: 14, ...TABULAR }}>{children}</div>
    </div>
  );
}

function MetricBlock({
  label,
  value,
  first,
}: {
  label: string;
  value: string;
  first?: boolean;
}) {
  return (
    <div
      style={{
        padding: first ? "2px 0 18px" : "18px 0",
        borderBottom: first ? undefined : undefined,
      }}
    >
      <div style={{ color: COLOR.secondary, fontSize: 14, marginBottom: 6 }}>
        {label}
      </div>
      <div
        style={{
          fontSize: 32,
          lineHeight: "38px",
          fontWeight: 600,
          color: COLOR.text,
          ...TABULAR,
        }}
      >
        {value}
      </div>
    </div>
  );
}

/**
 * Renders one research brief in the brand Layout B: a summary card
 * (premium vs NAV, risk flags, sources) beside a metrics card with the
 * large tabular figures, plus a details card with the remaining fields.
 * `mode` labels where the data came from so recorded demo data is never
 * mistaken for live data. A deviation at or above 5% engages the alert
 * state: red chip, red premium figure, red left border on the summary
 * card (red is semantic only, per the brand spec).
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
    <article style={{ marginTop: 24 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 24, alignItems: "stretch" }}>
        <section
          style={{
            ...cardStyle,
            flex: "7 1 430px",
            padding: "20px 24px 24px",
            ...(alert
              ? { borderLeft: `3px solid ${COLOR.red}` }
              : {}),
          }}
        >
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 10,
              alignItems: "center",
            }}
          >
            <h2 style={{ fontSize: 26, fontWeight: 600, margin: 0 }}>
              {brief.symbol}
            </h2>
            {mode === "live" ? (
              <span style={{ ...chipBaseStyle, background: COLOR.border, color: COLOR.text }}>
                <span
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: "50%",
                    background: COLOR.green,
                    marginRight: 7,
                    display: "inline-block",
                  }}
                />
                Live API data
              </span>
            ) : (
              <span style={grayChipStyle}>
                Recorded demo data (snapshot, not live)
              </span>
            )}
            {alert && (
              <span
                style={{
                  ...chipBaseStyle,
                  background: COLOR.red,
                  color: COLOR.text,
                  fontWeight: 600,
                  marginLeft: "auto",
                }}
              >
                Deviation alert: {formatPct(deviation)} vs NAV
              </span>
            )}
          </div>
          <p style={{ color: COLOR.tertiary, fontSize: 13, margin: "8px 0 0" }}>
            {brief.name}
          </p>

          {brief.premium && brief.market ? (
            <>
              <div
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  justifyContent: "space-between",
                  gap: 16,
                  padding: "16px 0 12px",
                  borderBottom: `1px solid ${COLOR.border}`,
                }}
              >
                <span style={{ fontSize: 15, fontWeight: 600 }}>Premium vs NAV</span>
                <span
                  style={{
                    fontSize: 22,
                    fontWeight: 600,
                    color: alert ? COLOR.red : COLOR.text,
                    ...TABULAR,
                  }}
                >
                  {formatPct(brief.premium.pct)}
                  <span
                    style={{
                      fontSize: 13,
                      fontWeight: 400,
                      color: COLOR.tertiary,
                      marginLeft: 8,
                    }}
                  >
                    {brief.premium.direction}
                  </span>
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  justifyContent: "space-between",
                  gap: 16,
                  padding: "12px 0",
                  borderBottom: `1px solid ${COLOR.border}`,
                }}
              >
                <span style={{ fontSize: 14, color: COLOR.secondary }}>
                  Market price (per token)
                </span>
                <span style={{ fontSize: 15, ...TABULAR }}>
                  {formatUsd(brief.market.price, 2)}
                  <span style={{ color: COLOR.tertiary, fontSize: 12, marginLeft: 8 }}>
                    {brief.market.source}
                  </span>
                </span>
              </div>
            </>
          ) : (
            <p style={{ color: COLOR.secondary, fontSize: 14, lineHeight: 1.6, margin: "16px 0 0" }}>
              {brief.reference.navPrice === undefined
                ? "No NAV is published for this token yet, so no premium/discount can be computed."
                : "Premium / discount not computed. Add a market price (with its source) in the lookup form to compare it against the NAV reference."}
            </p>
          )}

          <h3 style={sectionHeadingStyle}>Risk flags</h3>
          {brief.risks.length > 0 ? (
            <div>
              {brief.risks.map((risk) => (
                <div key={risk} style={hairlineRowStyle}>
                  {risk}
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: COLOR.secondary, fontSize: 14, margin: "4px 0 0" }}>
              No risk flags raised.
            </p>
          )}

          <h3 style={sectionHeadingStyle}>Sources</h3>
          <div>
            {brief.sources.map((source) => (
              <div key={source.label} style={hairlineRowStyle}>
                {source.url ? (
                  <a href={source.url} style={{ color: COLOR.secondary, textDecoration: "none" }}>
                    {source.label}
                  </a>
                ) : (
                  <span>{source.label}</span>
                )}
              </div>
            ))}
          </div>
        </section>

        <section
          style={{
            ...cardStyle,
            flex: "5 1 300px",
            padding: "20px 24px 8px",
          }}
          aria-label="Key metrics"
        >
          <MetricBlock label="Total supply" value={fmt2(brief.onChain.totalSupplyTokens)} first />
          <div style={{ borderTop: `1px solid ${COLOR.border}` }}>
            <MetricBlock
              label="Multiplier"
              value={brief.onChain.multiplier.toFixed(4)}
            />
          </div>
          <div style={{ borderTop: `1px solid ${COLOR.border}` }}>
            <MetricBlock
              label="NAV per token"
              value={formatUsd(brief.reference.navPrice, 2)}
            />
          </div>
        </section>
      </div>

      <section style={{ ...cardStyle, padding: "20px 24px 24px", marginTop: 24 }}>
        <h3 style={{ fontSize: 15, fontWeight: 600, margin: "0 0 14px" }}>Details</h3>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 18 }}>
          <DetailRow label="NAV per share">
            {formatUsd(brief.reference.navPerShare, 2)}
          </DetailRow>
          <DetailRow label="Supply (share equivalents)">
            {formatNumber(brief.onChain.totalSupplyShareEquivalents)}
          </DetailRow>
          <DetailRow label="NAV updated">
            {formatTimestamp(brief.reference.navPriceUpdatedAt)}
          </DetailRow>
          <DetailRow label="NAV source">{brief.reference.source}</DetailRow>
          <DetailRow label="Decimals">{brief.onChain.decimals}</DetailRow>
          <DetailRow label="ISIN">{brief.onChain.isin ?? "—"}</DetailRow>
          <DetailRow label="First mint">{brief.onChain.firstMintDate ?? "—"}</DetailRow>
          <DetailRow label="Paused features">
            {brief.onChain.pausedFeatures.length > 0
              ? brief.onChain.pausedFeatures.join(", ")
              : "None"}
          </DetailRow>
        </div>
      </section>

      <p style={{ color: COLOR.tertiary, fontSize: 13, marginTop: 20 }}>
        Contract {brief.contractAddress} · Base (chain {brief.chainId}) ·
        generated {formatTimestamp(brief.generatedAt)}
      </p>
      <p style={{ color: COLOR.tertiary, fontSize: 13, lineHeight: 1.6, marginTop: 8 }}>
        {brief.disclaimer}
      </p>
    </article>
  );
}
