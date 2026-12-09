/**
 * Normalized types for the Coinbase Tokenized Stocks API.
 *
 * The upstream API returns snake_case records and omits fields that hold
 * default values (for example a token with a multiplier of exactly 1 may
 * omit `multiplier`, and a token with zero supply may omit `total_supply`).
 * The client normalizes every record into the shape below, so the rest of
 * StockPilot never has to guess which fields exist.
 */
export interface TokenizedStock {
  /** ERC-20 (B20) token contract address on Base. */
  contractAddress: string;
  /** Ticker symbol as issued, e.g. "AAPLc". Coinbase symbols carry a "c" suffix. */
  symbol: string;
  name: string;
  description?: string;
  /** ERC-20 decimals of the token contract. */
  decimals: number;
  isin?: string;
  adgmIsin?: string;
  iconUrl?: string;
  /**
   * Total supply in token units (already normalized by `decimals` upstream).
   * This is a token-unit amount, NOT a share count. Multiply by `multiplier`
   * to get share equivalents.
   */
  totalSupply?: number;
  /**
   * Current token-to-share scaling factor. 1 means one token represents one
   * share. It changes when corporate actions (dividends, splits) are applied.
   * Normalized to 1 when the API omits the field.
   */
  multiplier: number;
  /**
   * Latest Chainlink NAV / reference value per token, in USD. This is a
   * reference value, not a live bid/ask or an execution price. Absent for
   * most tokens.
   */
  navPrice?: number;
  /** ISO timestamp of the last on-chain NAV update. */
  navPriceUpdatedAt?: string;
  /** Features the issuer has paused on-chain (empty when nothing is paused). */
  pausedFeatures: string[];
  firstMintDate?: string;
}

/** Raw record exactly as the API returns it (snake_case, fields optional). */
export interface RawTokenizedStock {
  contract_address?: string;
  symbol?: string;
  name?: string;
  description?: string;
  decimals?: number;
  isin?: string;
  adgm_isin?: string;
  icon_url?: string;
  total_supply?: number;
  multiplier?: number;
  nav_price?: number;
  nav_price_updated_at?: string;
  paused_features?: string[];
  first_mint_date?: string;
}

export interface ListTokensResponse {
  tokens: RawTokenizedStock[];
  next_page_token?: string;
}
