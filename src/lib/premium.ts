/**
 * Premium / discount and multiplier conversion math.
 *
 * Definitions used throughout StockPilot:
 * - The Tokenized Stocks API publishes a Chainlink NAV ("reference price")
 *   per token. A token's total-return price tracks
 *   `underlying share price x multiplier`, so:
 *     share-equivalent price = token price / multiplier
 *     token reference price  = share price x multiplier
 * - Premium/discount compares a market price for the token against the
 *   token's NAV reference price, both in USD per token:
 *     pct = (market - reference) / reference x 100
 *
 * All functions validate their inputs and throw RangeError on values that
 * cannot produce a meaningful result (non-finite numbers, a reference price
 * of zero or below, a negative market price, a non-positive multiplier).
 */

export type PremiumDirection = "premium" | "discount" | "par";

export interface PremiumResult {
  /** Signed percentage, e.g. 2.5 means the market price is 2.5% above reference. */
  pct: number;
  direction: PremiumDirection;
}

function assertFinite(value: number, label: string): void {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new RangeError(`${label} must be a finite number, got ${String(value)}`);
  }
}

function assertPositive(value: number, label: string): void {
  assertFinite(value, label);
  if (value <= 0) {
    throw new RangeError(`${label} must be greater than zero, got ${value}`);
  }
}

/**
 * Compare a market price (USD per token) with the NAV reference price
 * (USD per token) and return the signed premium/discount percentage.
 */
export function computePremium(
  marketPrice: number,
  referencePrice: number,
): PremiumResult {
  assertFinite(marketPrice, "marketPrice");
  if (marketPrice < 0) {
    throw new RangeError(`marketPrice must not be negative, got ${marketPrice}`);
  }
  assertPositive(referencePrice, "referencePrice");

  const pct = ((marketPrice - referencePrice) / referencePrice) * 100;
  const direction: PremiumDirection =
    Math.abs(pct) < 1e-9 ? "par" : pct > 0 ? "premium" : "discount";
  return { pct, direction };
}

/** Convert an underlying share price into the equivalent per-token reference price. */
export function tokenReferenceFromSharePrice(
  sharePrice: number,
  multiplier: number,
): number {
  assertPositive(sharePrice, "sharePrice");
  assertPositive(multiplier, "multiplier");
  return sharePrice * multiplier;
}

/** Convert a per-token price into the equivalent per-share price. */
export function shareEquivalentPrice(
  tokenPrice: number,
  multiplier: number,
): number {
  assertFinite(tokenPrice, "tokenPrice");
  if (tokenPrice < 0) {
    throw new RangeError(`tokenPrice must not be negative, got ${tokenPrice}`);
  }
  assertPositive(multiplier, "multiplier");
  return tokenPrice / multiplier;
}

/** Convert a token-unit amount into share equivalents (amount x multiplier). */
export function toShareEquivalents(tokenAmount: number, multiplier: number): number {
  assertFinite(tokenAmount, "tokenAmount");
  if (tokenAmount < 0) {
    throw new RangeError(`tokenAmount must not be negative, got ${tokenAmount}`);
  }
  assertPositive(multiplier, "multiplier");
  return tokenAmount * multiplier;
}

/** Convert a share amount back into token units (amount / multiplier). */
export function fromShareEquivalents(shareAmount: number, multiplier: number): number {
  assertFinite(shareAmount, "shareAmount");
  if (shareAmount < 0) {
    throw new RangeError(`shareAmount must not be negative, got ${shareAmount}`);
  }
  assertPositive(multiplier, "multiplier");
  return shareAmount / multiplier;
}
