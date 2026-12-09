import { TokenizedStocksClient, TokenNotFoundError } from "./api-client";
import { generateBrief, type MarketQuote, type ResearchBrief } from "./brief";
import { createRecordedClient } from "./recorded-client";
import type { BriefMode } from "./watchlist";

/**
 * Client-side brief fetching.
 *
 * Two runtimes are supported:
 *
 * - Server build (`npm run dev` / `npm start`): briefs come from the
 *   `/api/brief` route, which calls the Tokenized Stocks API server-side.
 * - Static export (GitHub Pages demo, built with `npm run build:pages`):
 *   there is no server, so briefs are generated in the browser. Recorded
 *   mode runs the engine against the bundled API sample and always works.
 *   Live mode calls the API directly from the browser; the API does not
 *   send CORS headers, so browsers block it — the error is surfaced with
 *   that explanation instead of failing silently.
 */

export interface BriefRequest {
  query: string;
  mode: BriefMode;
  marketQuote?: MarketQuote;
}

export const IS_STATIC_EXPORT =
  process.env.NEXT_PUBLIC_STATIC_EXPORT === "1";

export async function fetchBrief(request: BriefRequest): Promise<ResearchBrief> {
  if (IS_STATIC_EXPORT) {
    return fetchBriefInBrowser(request);
  }
  return fetchBriefFromRoute(request);
}

async function fetchBriefFromRoute(
  request: BriefRequest,
): Promise<ResearchBrief> {
  const params = new URLSearchParams({
    query: request.query,
    source: request.mode,
  });
  if (request.marketQuote) {
    params.set("market", String(request.marketQuote.price));
    params.set("marketSource", request.marketQuote.source);
  }
  let response: Response;
  try {
    response = await fetch(`/api/brief?${params.toString()}`);
  } catch {
    throw new Error(
      "Could not reach the brief endpoint. If this is the static demo, reload the page; if you run the app locally, make sure the dev server is up.",
    );
  }
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      body !== null &&
      typeof body === "object" &&
      "error" in body &&
      typeof (body as { error: unknown }).error === "string"
        ? (body as { error: string }).error
        : `Brief request failed (HTTP ${response.status}).`;
    throw new Error(message);
  }
  return body as ResearchBrief;
}

async function fetchBriefInBrowser(
  request: BriefRequest,
): Promise<ResearchBrief> {
  const client =
    request.mode === "recorded"
      ? createRecordedClient()
      : new TokenizedStocksClient();
  try {
    return await generateBrief(client, request.query, {
      marketQuote: request.marketQuote,
    });
  } catch (err) {
    if (err instanceof TokenNotFoundError) {
      throw new Error(
        request.mode === "recorded"
          ? `${err.message} The recorded demo sample only contains ANTc, SANc, and RKTc.`
          : err.message,
      );
    }
    if (request.mode === "live" && err instanceof Error) {
      throw new Error(
        `Live lookup failed (${err.message}). The Tokenized Stocks API does not send CORS headers, so browsers block direct calls from this static demo. Recorded mode works fully offline; for live data, run the app locally (npm run dev), where the /api/brief route calls the API server-side.`,
      );
    }
    throw err instanceof Error ? err : new Error(String(err));
  }
}
