import { DOCS_URL, TokenizedStocksClient } from "./api-client";
import {
  computePremium,
  shareEquivalentPrice,
  toShareEquivalents,
  type PremiumResult,
} from "./premium";

/**
 * Research brief generator.
 *
 * Given a token identifier (symbol or contract address), StockPilot pulls
 * the token's reference record from the Tokenized Stocks API and produces a
 * structured, source-cited brief: on-chain metrics, the Chainlink NAV
 * reference price, an optional premium/discount comparison against a
 * caller-supplied market price, and explicit risk flags.
 *
 * StockPilot is an information tool. It never invents a market price: the
 * premium/discount section is only computed when the caller supplies a
 * market quote with its source.
 */

export interface MarketQuote {
  /** Market price in USD per token. */
  price: number;
  /** Where the quote came from, e.g. "manual input" or a venue name. */
  source: string;
  /** ISO timestamp of the quote, if known. */
  asOf?: string;
}

export interface SourceRef {
  label: string;
  url: string;
}

export interface ResearchBrief {
  symbol: string;
  name: string;
  contractAddress: string;
  chain: "base";
  chainId: 8453;
  generatedAt: string;
  onChain: {
    /** Supply in token units, as published by the API. */
    totalSupplyTokens?: number;
    /** Supply converted to share equivalents (tokens x multiplier). */
    totalSupplyShareEquivalents?: number;
    multiplier: number;
    decimals: number;
    isin?: string;
    pausedFeatures: string[];
    firstMintDate?: string;
  };
  reference: {
    /** Chainlink NAV / reference value per token (USD), when published. */
    navPrice?: number;
    navPriceUpdatedAt?: string;
    /** NAV restated per share (navPrice / multiplier), when published. */
    navPerShare?: number;
    source: string;
  };
  market?: {
    price: number;
    source: string;
    asOf?: string;
  };
  premium?: PremiumResult & {
    /** Market price restated per share (price / multiplier). */
    marketPerShare: number;
  };
  risks: string[];
  sources: SourceRef[];
  disclaimer: string;
}

export interface GenerateBriefOptions {
  marketQuote?: MarketQuote;
  /** Clock override for tests. Default: now. */
  now?: Date;
  /** NAV older than this many hours is flagged as stale. Default 24. */
  staleNavHours?: number;
}

export const BRIEF_DISCLAIMER =
  "Research information only, not financial advice. NAV is a Chainlink-based " +
  "reference value, not a live bid/ask or execution price. Tokenized stocks " +
  "carry issuer, custody, liquidity, and regulatory risks; verify figures " +
  "against the cited sources before acting on them.";

export async function generateBrief(
  client: TokenizedStocksClient,
  query: string,
  options: GenerateBriefOptions = {},
): Promise<ResearchBrief> {
  const now = options.now ?? new Date();
  const staleNavHours = options.staleNavHours ?? 24;
  const token = await client.getToken(query);

  const risks: string[] = [];

  const totalSupplyShareEquivalents =
    token.totalSupply !== undefined
      ? toShareEquivalents(token.totalSupply, token.multiplier)
      : undefined;

  // --- reference price -------------------------------------------------
  let navPerShare: number | undefined;
  if (token.navPrice === undefined) {
    risks.push(
      "No Chainlink NAV/reference price is published for this token yet, so no premium/discount can be computed.",
    );
  } else {
    navPerShare = shareEquivalentPrice(token.navPrice, token.multiplier);
    if (token.navPriceUpdatedAt) {
      const updatedAt = new Date(token.navPriceUpdatedAt);
      const ageHours = (now.getTime() - updatedAt.getTime()) / 3_600_000;
      if (Number.isFinite(ageHours) && ageHours > staleNavHours) {
        risks.push(
          `NAV reference price is stale: last updated ${token.navPriceUpdatedAt} (more than ${staleNavHours}h before this brief).`,
        );
      }
    }
  }

  // --- supply and issuer state -----------------------------------------
  if (token.totalSupply === undefined || token.totalSupply === 0) {
    risks.push(
      "The API reports zero (or no) token supply for this token; it may not be actively issued yet.",
    );
  }
  if (token.pausedFeatures.length > 0) {
    risks.push(
      `The issuer has paused the following on-chain features: ${token.pausedFeatures.join(", ")}.`,
    );
  }
  if (token.multiplier !== 1) {
    risks.push(
      `Multiplier is ${token.multiplier} (not 1.0): one token currently represents ${token.multiplier} shares after corporate-action adjustments. Conversions in this brief apply the current multiplier.`,
    );
  }

  // --- premium / discount ----------------------------------------------
  let premium: ResearchBrief["premium"];
  if (options.marketQuote) {
    if (token.navPrice === undefined) {
      risks.push(
        "A market quote was supplied, but without a published NAV reference price the premium/discount cannot be computed.",
      );
    } else {
      const result = computePremium(options.marketQuote.price, token.navPrice);
      premium = {
        ...result,
        marketPerShare: shareEquivalentPrice(
          options.marketQuote.price,
          token.multiplier,
        ),
      };
      if (Math.abs(result.pct) >= 5) {
        risks.push(
          `Market price deviates from the NAV reference by ${result.pct.toFixed(2)}% (over the 5% flag threshold); large deviations can signal thin liquidity or a stale quote.`,
        );
      }
    }
  } else {
    risks.push(
      "No market price was supplied, so premium/discount is not computed. Supplying a quote with its source enables it.",
    );
  }

  const sources: SourceRef[] = [
    {
      label: "Coinbase Tokenized Stocks API — token list record",
      url: client.baseUrl,
    },
    {
      label: "Coinbase Tokenized Stocks API — total supply endpoint",
      url: `${client.baseUrl}/total-supply/${token.contractAddress}`,
    },
    {
      label: "Base documentation — Tokenized Stocks API",
      url: DOCS_URL,
    },
  ];
  if (options.marketQuote) {
    sources.push({
      label: `Market quote supplied by caller: ${options.marketQuote.source}`,
      url: "",
    });
  }

  return {
    symbol: token.symbol,
    name: token.name,
    contractAddress: token.contractAddress,
    chain: "base",
    chainId: 8453,
    generatedAt: now.toISOString(),
    onChain: {
      totalSupplyTokens: token.totalSupply,
      totalSupplyShareEquivalents,
      multiplier: token.multiplier,
      decimals: token.decimals,
      isin: token.isin,
      pausedFeatures: token.pausedFeatures,
      firstMintDate: token.firstMintDate,
    },
    reference: {
      navPrice: token.navPrice,
      navPriceUpdatedAt: token.navPriceUpdatedAt,
      navPerShare,
      source: "Chainlink NAV via Coinbase Tokenized Stocks API",
    },
    market: options.marketQuote
      ? {
          price: options.marketQuote.price,
          source: options.marketQuote.source,
          asOf: options.marketQuote.asOf,
        }
      : undefined,
    premium,
    risks,
    sources,
    disclaimer: BRIEF_DISCLAIMER,
  };
}
