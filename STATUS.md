# StockPilot — Status

Last updated: 2026-12-09 (build round 1: data engine)

## Round 1 — Data engine: DONE

- [x] Next.js 15 + TypeScript scaffold in this repo (App Router, local git, no remote)
- [x] Tokenized Stocks API client (`src/lib/api-client.ts`)
  - list (with pagination), lookup by symbol / bare ticker / contract address,
    total supply, metadata; injectable fetch for tests and offline mode
  - response normalization for the API's omitted-default-fields behavior
    (an omitted `multiplier` means 1, an omitted `total_supply` means unset)
- [x] Premium/discount + multiplier math (`src/lib/premium.ts`)
  - premium/discount vs NAV reference, share-price ↔ token-price conversion,
    token ↔ share-equivalent amounts, strict input validation
- [x] Research brief generator (`src/lib/brief.ts`)
  - structured brief object: on-chain metrics, NAV reference (per token and
    per share), optional premium/discount against a caller-supplied sourced
    quote, risk flags (missing/stale NAV, paused features, zero supply,
    non-1 multiplier, deviation ≥ 5%), source citations, disclaimer
- [x] JSON endpoint `GET /api/brief?query=…` (`source=live|recorded`)
- [x] Offline recorded mode (`src/lib/recorded-client.ts`) backed by
  `fixtures/tokenized-stocks-sample.json`
- [x] README (problem/solution, quick start, data source, testnet note), MIT LICENSE

## Verification (all run 2026-12-09, this machine)

- `npm test` — **39/39 tests pass** (3 files: premium 15, api-client 15, brief 9),
  fully offline against recorded/mock API responses
- `npm run build` — **passes** (type check clean; `/` static, `/api/brief` dynamic)
- Live end-to-end smoke against the production build:
  - `GET /api/brief?query=ANTc&market=127.6935` → HTTP 200 with a real brief
    (supply 13451.20604429 tokens, NAV 115.455 updated 2026-12-09T13:33:09Z,
    premium +10.60% with the deviation flag, 4 cited sources)
  - recorded mode (`source=recorded`) → HTTP 200; unknown symbol → HTTP 404
    with a clean error body

## API field test — Tokenized Stocks API (Coinbase, via docs.base.org)

- Base URL `https://api.coinbase.com/v1/tokenized-stocks` — **reachable, HTTP 200,
  public, no API key required** (probed 2026-12-09). No BLOCKER.
- List endpoint paginates at 100 records/page via `page_token`; the full list
  had 174+ records. Only a minority of tokens publish `nav_price` yet
  (7 of the first 100 in the probe); most multipliers are 1, a few differ
  (e.g. SANc 1.0105710788687274).
- `GET /total-supply/{contract_address}` returns a bare JSON number (HTTP 200).
- **Gotcha found and fixed:** the API returns **HTTP 404 for a trailing slash**
  on the list path (`/v1/tokenized-stocks/`). The client requests the bare URL;
  a regression test pins this.
- Fixture `fixtures/tokenized-stocks-sample.json` holds three real records
  (ANTc, SANc, RKTc) recorded 2026-12-09, descriptions truncated; it is a
  snapshot for tests/demo, not live data.

## Next blocks (in order)

1. Web UI: brief lookup page rendering the brief, watchlist with per-token
   deviation thresholds and alert state (local persistence first)
2. Hosted demo deployment
3. Demo screen recording (≤3 min) + X post copy (@buildonbase) — post only
   after main-agent approval
4. Google submission form (needs the X post link) and final rules check
   (Base Stocks Maxxing Season; submission deadline 2026-12-12 23:59 UTC
   per the latest organizer read)

## Blockers

- None for the data engine. The API needs no key and no account.
- Submission-side gates (unchanged from execution package #16): the X post
  needs main-agent approval before publishing; the Google form can only be
  filled after the X post exists.
