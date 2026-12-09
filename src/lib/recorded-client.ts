import { TokenizedStocksClient, type FetchLike } from "./api-client";
import type { ListTokensResponse } from "./types";
// Recorded 2026-12-09 from the live public API (three real records,
// descriptions truncated). See fixtures/tokenized-stocks-sample.json.
import sample from "../../fixtures/tokenized-stocks-sample.json";

/**
 * Offline client backed by the recorded API sample in /fixtures.
 * Used for the demo fallback (`/api/brief?source=recorded`) and local
 * development without network access. Data is a snapshot, not live.
 */
export function createRecordedClient(): TokenizedStocksClient {
  const data = sample as unknown as ListTokensResponse & {
    _recorded?: string;
  };

  const fetchFn: FetchLike = async (url: string) => {
    const parsed = new URL(url);
    const ok = (body: unknown) => ({
      ok: true,
      status: 200,
      json: async () => body,
      text: async () => JSON.stringify(body),
    });
    const notFound = (body: unknown) => ({
      ok: false,
      status: 404,
      json: async () => body,
      text: async () => JSON.stringify(body),
    });

    if (parsed.pathname.endsWith("/total-supply") || parsed.pathname.includes("/total-supply/")) {
      const address = parsed.pathname.split("/total-supply/")[1] ?? "";
      const token = data.tokens.find(
        (t) => t.contract_address?.toLowerCase() === address.toLowerCase(),
      );
      if (!token) return notFound({ error: "unknown contract" });
      return ok(token.total_supply ?? 0);
    }
    if (parsed.pathname.includes("/metadata/")) {
      const ticker = decodeURIComponent(
        parsed.pathname.split("/metadata/")[1] ?? "",
      );
      const token = data.tokens.find(
        (t) => t.symbol?.toUpperCase() === ticker.toUpperCase(),
      );
      if (!token) return notFound({ error: "unknown ticker" });
      return ok({
        name: token.name,
        symbol: token.symbol,
        description: token.description,
      });
    }
    // List endpoint: serve the single recorded page.
    return ok({ tokens: data.tokens });
  };

  return new TokenizedStocksClient({ fetchFn });
}
