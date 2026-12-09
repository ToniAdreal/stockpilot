import { describe, expect, it } from "vitest";
import {
  TokenizedStocksApiError,
  TokenizedStocksClient,
  TokenNotFoundError,
  normalizeToken,
  type FetchLike,
} from "@/lib/api-client";
import type { ListTokensResponse } from "@/lib/types";
// Recorded 2026-12-09 from the live public API (descriptions truncated).
import sample from "../fixtures/tokenized-stocks-sample.json";

const recorded = sample as unknown as ListTokensResponse;

/** Minimal in-memory stand-in for the real API, serving the recorded sample. */
function fakeFetch(pages: ListTokensResponse[] = [recorded]): FetchLike {
  return async (url: string) => {
    const parsed = new URL(url);
    const ok = (body: unknown) => ({
      ok: true,
      status: 200,
      json: async () => body,
      text: async () => JSON.stringify(body),
    });
    if (parsed.pathname.includes("/total-supply/")) {
      const address = parsed.pathname.split("/total-supply/")[1];
      const token = recorded.tokens.find(
        (t) => t.contract_address?.toLowerCase() === address?.toLowerCase(),
      );
      if (!token) {
        return {
          ok: false,
          status: 404,
          json: async () => ({}),
          text: async () => "not found",
        };
      }
      return ok(token.total_supply ?? 0);
    }
    const pageToken = parsed.searchParams.get("page_token");
    const index = pageToken ? Number(pageToken) : 0;
    return ok(pages[index] ?? { tokens: [] });
  };
}

describe("normalizeToken", () => {
  it("maps snake_case fields to the normalized shape", () => {
    const t = normalizeToken(recorded.tokens[0]);
    expect(t.symbol).toBe("ANTc");
    expect(t.contractAddress).toBe(
      "0xb20000000000000000000016e38FD364d271Ba28",
    );
    expect(t.navPrice).toBe(116.085);
    expect(t.totalSupply).toBe(13451.20604429);
    expect(t.pausedFeatures).toEqual([]);
  });

  it("defaults an omitted multiplier to 1", () => {
    const t = normalizeToken({
      contract_address: "0x0000000000000000000000000000000000000001",
      symbol: "DEMOC",
      name: "Demo",
    });
    expect(t.multiplier).toBe(1);
    expect(t.decimals).toBe(18);
  });

  it("throws on a record without identity fields", () => {
    expect(() => normalizeToken({ symbol: "X" })).toThrow(
      TokenizedStocksApiError,
    );
  });
});

describe("TokenizedStocksClient (recorded fixture)", () => {
  const client = new TokenizedStocksClient({ fetchFn: fakeFetch() });

  it("lists and normalizes all recorded tokens", async () => {
    const tokens = await client.listTokens();
    expect(tokens).toHaveLength(3);
    expect(tokens.map((t) => t.symbol)).toEqual(["ANTc", "SANc", "RKTc"]);
  });

  it("follows pagination across pages", async () => {
    const paged = new TokenizedStocksClient({
      fetchFn: fakeFetch([
        { tokens: [recorded.tokens[0]], next_page_token: "1" },
        { tokens: [recorded.tokens[1], recorded.tokens[2]] },
      ]),
    });
    const tokens = await paged.listTokens();
    expect(tokens).toHaveLength(3);
  });

  it("finds a token by exact symbol, case-insensitively", async () => {
    const t = await client.getTokenBySymbol("antc");
    expect(t.symbol).toBe("ANTc");
  });

  it("finds a token by bare ticker without the Coinbase 'c' suffix", async () => {
    const t = await client.getTokenBySymbol("RKT");
    expect(t.symbol).toBe("RKTc");
  });

  it("finds a token by contract address, case-insensitively", async () => {
    const t = await client.getTokenByAddress(
      "0xB20000000000000000000016E38FD364D271BA28",
    );
    expect(t.symbol).toBe("ANTc");
  });

  it("routes getToken by query shape", async () => {
    const bySymbol = await client.getToken("SANc");
    expect(bySymbol.multiplier).toBeCloseTo(1.0105710788687274, 12);
    const byAddress = await client.getToken(bySymbol.contractAddress);
    expect(byAddress.symbol).toBe("SANc");
  });

  it("reads total supply from the dedicated endpoint", async () => {
    const rkt = recorded.tokens[2];
    const supply = await client.getTotalSupply(rkt.contract_address!);
    expect(supply).toBe(1630);
  });

  it("throws TokenNotFoundError for an unknown symbol", async () => {
    await expect(client.getTokenBySymbol("ZZZZ")).rejects.toBeInstanceOf(
      TokenNotFoundError,
    );
  });

  it("rejects a malformed address for total supply", async () => {
    await expect(client.getTotalSupply("not-an-address")).rejects.toBeInstanceOf(
      TokenizedStocksApiError,
    );
  });

  it("requests the bare list URL with no trailing slash (the live API 404s on one)", async () => {
    const seen: string[] = [];
    const spy = new TokenizedStocksClient({
      fetchFn: async (url: string) => {
        seen.push(url);
        return {
          ok: true,
          status: 200,
          json: async () => recorded,
          text: async () => "",
        };
      },
    });
    await spy.listTokens();
    expect(seen[0]).toBe("https://api.coinbase.com/v1/tokenized-stocks");
  });

  it("surfaces HTTP errors as TokenizedStocksApiError with the status", async () => {
    const failing = new TokenizedStocksClient({
      fetchFn: async () => ({
        ok: false,
        status: 500,
        json: async () => ({}),
        text: async () => "server error",
      }),
    });
    await expect(failing.listTokens()).rejects.toMatchObject({
      name: "TokenizedStocksApiError",
      status: 500,
    });
  });

  it("wraps network failures in TokenizedStocksApiError", async () => {
    const offline = new TokenizedStocksClient({
      fetchFn: async () => {
        throw new Error("ECONNREFUSED");
      },
    });
    await expect(offline.listTokens()).rejects.toBeInstanceOf(
      TokenizedStocksApiError,
    );
  });
});
