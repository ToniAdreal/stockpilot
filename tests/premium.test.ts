import { describe, expect, it } from "vitest";
import {
  computePremium,
  fromShareEquivalents,
  shareEquivalentPrice,
  toShareEquivalents,
  tokenReferenceFromSharePrice,
} from "@/lib/premium";

describe("computePremium", () => {
  it("reports a premium when the market price is above the reference", () => {
    const r = computePremium(110, 100);
    expect(r.pct).toBeCloseTo(10, 10);
    expect(r.direction).toBe("premium");
  });

  it("reports a discount when the market price is below the reference", () => {
    const r = computePremium(90, 100);
    expect(r.pct).toBeCloseTo(-10, 10);
    expect(r.direction).toBe("discount");
  });

  it("reports par when the prices are equal", () => {
    const r = computePremium(100, 100);
    expect(r.pct).toBe(0);
    expect(r.direction).toBe("par");
  });

  it("handles fractional prices precisely", () => {
    const r = computePremium(127.6935, 116.085);
    expect(r.pct).toBeCloseTo(10, 8);
    expect(r.direction).toBe("premium");
  });

  it("rejects a zero reference price", () => {
    expect(() => computePremium(100, 0)).toThrow(RangeError);
  });

  it("rejects a negative reference price", () => {
    expect(() => computePremium(100, -5)).toThrow(RangeError);
  });

  it("rejects a negative market price", () => {
    expect(() => computePremium(-1, 100)).toThrow(RangeError);
  });

  it("rejects non-finite inputs", () => {
    expect(() => computePremium(Number.NaN, 100)).toThrow(RangeError);
    expect(() => computePremium(100, Number.POSITIVE_INFINITY)).toThrow(
      RangeError,
    );
  });
});

describe("multiplier conversions", () => {
  it("converts a share price to a token reference price (2-for-1 split example)", () => {
    // After a 2-for-1 split the share trades at $100 and the multiplier is 2,
    // so the token reference price stays at $200.
    expect(tokenReferenceFromSharePrice(100, 2)).toBe(200);
  });

  it("converts a token price back to a share-equivalent price", () => {
    expect(shareEquivalentPrice(200, 2)).toBe(100);
  });

  it("converts token amounts to share equivalents (dividend example)", () => {
    // 2% cash dividend reinvested: multiplier 1.02, 10 tokens -> 10.2 shares.
    expect(toShareEquivalents(10, 1.02)).toBeCloseTo(10.2, 10);
  });

  it("round-trips share equivalents", () => {
    const shares = toShareEquivalents(1234.5, 1.0105710788687274);
    expect(fromShareEquivalents(shares, 1.0105710788687274)).toBeCloseTo(
      1234.5,
      8,
    );
  });

  it("is the identity when the multiplier is 1", () => {
    expect(toShareEquivalents(42, 1)).toBe(42);
    expect(shareEquivalentPrice(42, 1)).toBe(42);
  });

  it("rejects a zero or negative multiplier", () => {
    expect(() => toShareEquivalents(10, 0)).toThrow(RangeError);
    expect(() => shareEquivalentPrice(10, -1)).toThrow(RangeError);
    expect(() => tokenReferenceFromSharePrice(10, 0)).toThrow(RangeError);
  });

  it("rejects negative amounts", () => {
    expect(() => toShareEquivalents(-1, 1)).toThrow(RangeError);
    expect(() => fromShareEquivalents(-1, 1)).toThrow(RangeError);
  });
});
