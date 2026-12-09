import { NextRequest, NextResponse } from "next/server";
import {
  TokenizedStocksApiError,
  TokenizedStocksClient,
  TokenNotFoundError,
} from "@/lib/api-client";
import { generateBrief, type MarketQuote } from "@/lib/brief";
import { createRecordedClient } from "@/lib/recorded-client";

export const dynamic = "force-dynamic";

/**
 * GET /api/brief?query=<symbol-or-address>[&market=<usd>][&marketSource=<label>][&source=live|recorded]
 *
 * Returns a structured research brief as JSON. `source=recorded` runs the
 * engine against the recorded API sample in /fixtures (offline demo mode).
 */
export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const query =
    params.get("query") ?? params.get("symbol") ?? params.get("address");
  if (!query) {
    return NextResponse.json(
      { error: "Missing required parameter: ?query=<symbol-or-address>" },
      { status: 400 },
    );
  }

  let marketQuote: MarketQuote | undefined;
  const marketParam = params.get("market");
  if (marketParam !== null) {
    const price = Number(marketParam);
    if (!Number.isFinite(price) || price < 0) {
      return NextResponse.json(
        { error: `Invalid market price: ${marketParam}` },
        { status: 400 },
      );
    }
    marketQuote = {
      price,
      source: params.get("marketSource") ?? "manual query parameter",
    };
  }

  const client =
    params.get("source") === "recorded"
      ? createRecordedClient()
      : new TokenizedStocksClient();

  try {
    const brief = await generateBrief(client, query, { marketQuote });
    return NextResponse.json(brief);
  } catch (err) {
    if (err instanceof TokenNotFoundError) {
      return NextResponse.json({ error: err.message }, { status: 404 });
    }
    if (err instanceof TokenizedStocksApiError) {
      return NextResponse.json({ error: err.message }, { status: 502 });
    }
    throw err;
  }
}
