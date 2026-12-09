import { describe, expect, it } from "vitest";
import { createRecordedClient } from "@/lib/recorded-client";
import { generateBrief } from "@/lib/brief";

// The recorded fixture was captured 2026-12-09; ANTc's NAV was updated
// 2026-12-09T13:08:38Z, so a "now" shortly after keeps it fresh.
const FRESH_NOW = new Date("2026-12-09T14:00:00Z");
const STALE_NOW = new Date("2026-12-20T14:00:00Z");

describe("generateBrief (recorded fixture)", () => {
  const client = createRecordedClient();

  it("builds a brief with on-chain metrics and the NAV reference", async () => {
    const brief = await generateBrief(client, "ANTc", { now: FRESH_NOW });
    expect(brief.symbol).toBe("ANTc");
    expect(brief.name).toBe("Anthropic, PBC");
    expect(brief.chain).toBe("base");
    expect(brief.chainId).toBe(8453);
    expect(brief.onChain.totalSupplyTokens).toBe(13451.20604429);
    expect(brief.onChain.totalSupplyShareEquivalents).toBeCloseTo(
      13451.20604429,
      8,
    );
    expect(brief.onChain.multiplier).toBe(1);
    expect(brief.reference.navPrice).toBe(116.085);
    expect(brief.reference.navPerShare).toBeCloseTo(116.085, 10);
    expect(brief.generatedAt).toBe("2026-12-09T14:00:00.000Z");
  });

  it("computes premium when a sourced market quote is supplied", async () => {
    const brief = await generateBrief(client, "ANTc", {
      now: FRESH_NOW,
      marketQuote: { price: 127.6935, source: "test fixture quote" },
    });
    expect(brief.premium).toBeDefined();
    expect(brief.premium!.pct).toBeCloseTo(10, 8);
    expect(brief.premium!.direction).toBe("premium");
    expect(brief.market?.source).toBe("test fixture quote");
    // +10% crosses the 5% deviation flag threshold.
    expect(brief.risks.some((r) => r.includes("deviates"))).toBe(true);
  });

  it("does not compute a premium without a market quote, and says why", async () => {
    const brief = await generateBrief(client, "ANTc", { now: FRESH_NOW });
    expect(brief.premium).toBeUndefined();
    expect(brief.risks.some((r) => r.includes("No market price"))).toBe(true);
  });

  it("flags a stale NAV reference price", async () => {
    const brief = await generateBrief(client, "ANTc", { now: STALE_NOW });
    expect(brief.risks.some((r) => r.includes("stale"))).toBe(true);
  });

  it("does not flag a fresh NAV as stale", async () => {
    const brief = await generateBrief(client, "ANTc", { now: FRESH_NOW });
    expect(brief.risks.some((r) => r.includes("stale"))).toBe(false);
  });

  it("applies a non-1 multiplier to share equivalents and flags it", async () => {
    const brief = await generateBrief(client, "SANc", { now: FRESH_NOW });
    expect(brief.onChain.multiplier).toBeCloseTo(1.0105710788687274, 12);
    expect(brief.onChain.totalSupplyTokens).toBe(2491);
    expect(brief.onChain.totalSupplyShareEquivalents).toBeCloseTo(
      2491 * 1.0105710788687274,
      6,
    );
    expect(brief.risks.some((r) => r.includes("Multiplier is"))).toBe(true);
  });

  it("flags a missing NAV and skips the premium even with a quote", async () => {
    const brief = await generateBrief(client, "SANc", {
      now: FRESH_NOW,
      marketQuote: { price: 50, source: "test fixture quote" },
    });
    expect(brief.reference.navPrice).toBeUndefined();
    expect(brief.premium).toBeUndefined();
    expect(
      brief.risks.some((r) => r.includes("No Chainlink NAV")),
    ).toBe(true);
  });

  it("resolves a bare ticker and a contract address to the same brief", async () => {
    const byTicker = await generateBrief(client, "RKT", { now: FRESH_NOW });
    const byAddress = await generateBrief(
      client,
      "0xb200000000000000000000000D3176ee4af1102d",
      { now: FRESH_NOW },
    );
    expect(byTicker.symbol).toBe("RKTc");
    expect(byAddress.contractAddress).toBe(byTicker.contractAddress);
  });

  it("cites its sources and carries the disclaimer", async () => {
    const brief = await generateBrief(client, "ANTc", { now: FRESH_NOW });
    const urls = brief.sources.map((s) => s.url);
    expect(urls).toContain(
      "https://docs.base.org/sdks/tokenized-stocks/overview",
    );
    expect(
      urls.some((u) => u.includes("/total-supply/0xb200")),
    ).toBe(true);
    expect(brief.disclaimer).toContain("not financial advice");
  });
});
