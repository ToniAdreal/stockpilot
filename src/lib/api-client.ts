import type {
  ListTokensResponse,
  RawTokenizedStock,
  TokenizedStock,
} from "./types";

/**
 * Read-only client for the public Coinbase Tokenized Stocks API.
 *
 * - Base URL: https://api.coinbase.com/v1/tokenized-stocks
 * - Documented at https://docs.base.org/sdks/tokenized-stocks/overview
 * - Public and read-only. No API key, no wallet, no signing.
 *
 * The fetch implementation is injectable so tests and the offline
 * "recorded" mode can run without network access.
 */

export const DEFAULT_BASE_URL = "https://api.coinbase.com/v1/tokenized-stocks";
export const DOCS_URL = "https://docs.base.org/sdks/tokenized-stocks/overview";

export type FetchLike = (
  url: string,
  init?: RequestInit,
) => Promise<Pick<Response, "ok" | "status" | "json" | "text">>;

export interface TokenizedStocksClientOptions {
  baseUrl?: string;
  fetchFn?: FetchLike;
  /** Safety cap on list pagination. Default 20 pages (100 records per page). */
  maxPages?: number;
}

export class TokenizedStocksApiError extends Error {
  readonly status?: number;
  readonly url: string;

  constructor(message: string, url: string, status?: number) {
    super(message);
    this.name = "TokenizedStocksApiError";
    this.url = url;
    this.status = status;
  }
}

export class TokenNotFoundError extends Error {
  readonly query: string;

  constructor(query: string) {
    super(`No tokenized stock found for "${query}"`);
    this.name = "TokenNotFoundError";
    this.query = query;
  }
}

const ADDRESS_RE = /^0x[0-9a-fA-F]{40}$/;

export function isContractAddress(value: string): boolean {
  return ADDRESS_RE.test(value.trim());
}

/** Normalize one raw API record. Throws on records missing identity fields. */
export function normalizeToken(raw: RawTokenizedStock): TokenizedStock {
  if (!raw.contract_address || !raw.symbol) {
    throw new TokenizedStocksApiError(
      "Malformed token record: missing contract_address or symbol",
      "normalizeToken",
    );
  }
  return {
    contractAddress: raw.contract_address,
    symbol: raw.symbol,
    name: raw.name ?? raw.symbol,
    description: raw.description,
    decimals: raw.decimals ?? 18,
    isin: raw.isin,
    adgmIsin: raw.adgm_isin,
    iconUrl: raw.icon_url,
    totalSupply: raw.total_supply,
    // The API omits default-valued fields; an omitted multiplier means 1.
    multiplier:
      typeof raw.multiplier === "number" && raw.multiplier > 0
        ? raw.multiplier
        : 1,
    navPrice: raw.nav_price,
    navPriceUpdatedAt: raw.nav_price_updated_at,
    pausedFeatures: raw.paused_features ?? [],
    firstMintDate: raw.first_mint_date,
  };
}

export class TokenizedStocksClient {
  readonly baseUrl: string;
  private readonly fetchFn: FetchLike;
  private readonly maxPages: number;

  constructor(options: TokenizedStocksClientOptions = {}) {
    this.baseUrl = (options.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, "");
    this.fetchFn =
      options.fetchFn ?? ((url, init) => fetch(url, init) as Promise<Response>);
    this.maxPages = options.maxPages ?? 20;
  }

  private async getJson<T>(url: string): Promise<T> {
    let res: Awaited<ReturnType<FetchLike>>;
    try {
      res = await this.fetchFn(url, {
        headers: { accept: "application/json" },
      });
    } catch (err) {
      throw new TokenizedStocksApiError(
        `Request to Tokenized Stocks API failed: ${
          err instanceof Error ? err.message : String(err)
        }`,
        url,
      );
    }
    if (!res.ok) {
      throw new TokenizedStocksApiError(
        `Tokenized Stocks API returned HTTP ${res.status}`,
        url,
        res.status,
      );
    }
    try {
      return (await res.json()) as T;
    } catch {
      throw new TokenizedStocksApiError(
        "Tokenized Stocks API returned a non-JSON response",
        url,
        res.status,
      );
    }
  }

  /** List every tokenized-stock record, following pagination to the end. */
  async listTokens(
    options: { includeZeroSupply?: boolean } = {},
  ): Promise<TokenizedStock[]> {
    const includeZeroSupply = options.includeZeroSupply ?? true;
    const all: TokenizedStock[] = [];
    let pageToken: string | undefined;

    for (let page = 0; page < this.maxPages; page += 1) {
      const params = new URLSearchParams();
      if (!includeZeroSupply) params.set("include_zero_supply", "false");
      if (pageToken) params.set("page_token", pageToken);
      const qs = params.toString();
      // NOTE: the live API 404s on a trailing slash — the list path must be
      // the bare base URL (verified 2026-12-09).
      const url = qs ? `${this.baseUrl}?${qs}` : this.baseUrl;
      const data = await this.getJson<ListTokensResponse>(url);
      for (const raw of data.tokens ?? []) {
        all.push(normalizeToken(raw));
      }
      if (!data.next_page_token) return all;
      pageToken = data.next_page_token;
    }
    throw new TokenizedStocksApiError(
      `Pagination exceeded the safety cap of ${this.maxPages} pages`,
      this.baseUrl,
    );
  }

  /**
   * Find one token by symbol. Matching is case-insensitive. Coinbase symbols
   * carry a "c" suffix (e.g. "AAPLc"), so a bare ticker ("AAPL") also
   * matches the issued symbol ("AAPLc").
   */
  async getTokenBySymbol(symbol: string): Promise<TokenizedStock> {
    const wanted = symbol.trim().toUpperCase();
    if (!wanted) throw new TokenNotFoundError(symbol);
    const tokens = await this.listTokens();
    const exact = tokens.find((t) => t.symbol.toUpperCase() === wanted);
    if (exact) return exact;
    const withSuffix = tokens.find(
      (t) => t.symbol.toUpperCase() === `${wanted}C`,
    );
    if (withSuffix) return withSuffix;
    throw new TokenNotFoundError(symbol);
  }

  /** Find one token by its contract address (case-insensitive). */
  async getTokenByAddress(address: string): Promise<TokenizedStock> {
    const wanted = address.trim().toLowerCase();
    const tokens = await this.listTokens();
    const found = tokens.find(
      (t) => t.contractAddress.toLowerCase() === wanted,
    );
    if (!found) throw new TokenNotFoundError(address);
    return found;
  }

  /** Resolve a user query: a 0x address goes to address lookup, anything else to symbol lookup. */
  async getToken(query: string): Promise<TokenizedStock> {
    return isContractAddress(query)
      ? this.getTokenByAddress(query)
      : this.getTokenBySymbol(query);
  }

  /** Total supply in token units, from the dedicated endpoint (bare JSON number). */
  async getTotalSupply(contractAddress: string): Promise<number> {
    if (!isContractAddress(contractAddress)) {
      throw new TokenizedStocksApiError(
        `Not a contract address: ${contractAddress}`,
        `${this.baseUrl}/total-supply/${contractAddress}`,
      );
    }
    const value = await this.getJson<number>(
      `${this.baseUrl}/total-supply/${contractAddress}`,
    );
    if (typeof value !== "number" || !Number.isFinite(value)) {
      throw new TokenizedStocksApiError(
        "Total supply endpoint returned a non-numeric value",
        `${this.baseUrl}/total-supply/${contractAddress}`,
      );
    }
    return value;
  }

  /** Raw contractURI-style metadata document for a ticker, as returned by the API. */
  async getMetadata(ticker: string): Promise<unknown> {
    return this.getJson<unknown>(
      `${this.baseUrl}/metadata/${encodeURIComponent(ticker)}`,
    );
  }
}
