# StockPilot

A read-only research agent for Coinbase tokenized stocks on Base.

**The problem.** Tokenized stocks on Base (the B20 standard) look like ordinary ERC-20 tokens, but one token is not always one share: dividends and splits are applied through an on-chain *multiplier*, reference prices come from Chainlink NAV feeds that update irregularly, and the basic facts about a token (contract, supply, multiplier, pause state, NAV) are scattered across contract reads. Eyeballing a token page makes it easy to misread supply as share count or to treat a stale NAV as a live price.

**What StockPilot does.** Give it a token symbol or contract address and it builds a structured research brief:

- **On-chain metrics** — contract address, total supply in token units *and* in share equivalents (tokens × multiplier), decimals, ISIN, paused features, first mint date.
- **Reference price** — the latest Chainlink NAV published through the Tokenized Stocks API, restated per share, with its update timestamp.
- **Premium / discount** — when you supply a market quote (with its source), the signed deviation of that quote from the NAV reference, in percent and per share.
- **Risk flags** — missing or stale NAV, paused features, zero supply, non-1 multipliers, and deviations over 5%.
- **Citations** — every brief links the API endpoints and documentation it used. StockPilot never invents a market price: no quote in, no premium out.

StockPilot is an information tool. It does not trade, does not connect to a wallet, does not hold funds, and its output is research information, not financial advice.

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
```

Then request a brief:

```bash
# By symbol (a bare ticker like ANT also matches the issued symbol ANTc)
curl 'http://localhost:3000/api/brief?query=ANTc'

# By contract address, with a sourced market quote for premium/discount
curl 'http://localhost:3000/api/brief?query=0xb20000000000000000000016e38FD364d271Ba28&market=127.69&marketSource=manual'

# Offline mode, backed by the recorded API sample in /fixtures
curl 'http://localhost:3000/api/brief?query=RKTc&source=recorded'
```

## Tests and build

```bash
npm test           # vitest: API client, premium math, brief generator
npm run build      # production build
```

Tests run entirely offline against recorded API responses (`fixtures/tokenized-stocks-sample.json`, captured from the live API on 2026-12-09 with descriptions truncated).

## Data source

All reference data comes from the **Coinbase Tokenized Stocks API**:

- Base URL: `https://api.coinbase.com/v1/tokenized-stocks`
- Docs: <https://docs.base.org/sdks/tokenized-stocks/overview>
- Public and read-only. **No API key, account, or wallet is required.**

Endpoints used: `GET /` (token list, paginated), `GET /total-supply/{contract_address}`, `GET /metadata/{ticker}`.

Field semantics that matter (from the official docs):

- `total_supply` is in **token units**, not shares. Share equivalents = `total_supply × multiplier`.
- `multiplier` is the current token-to-share scaling factor. It changes when corporate actions are applied, and the API omits the field when it equals 1.
- `nav_price` is the most recent Chainlink-based NAV/reference value per token. It is **not** a live bid/ask or execution price, and most tokens do not have one yet.

## Testnet note

StockPilot only reads public reference data about tokens issued on **Base mainnet** (chain id 8453); the data describes real issued tokens, but StockPilot itself performs no on-chain writes, holds no keys, and moves no funds, on mainnet or on Base Sepolia. Development and testing run fully offline against recorded responses, so no testnet deployment or faucet funds are needed for the research engine. Any future on-chain interaction will target Base Sepolia first.

## Project layout

```
src/lib/api-client.ts      Tokenized Stocks API client (injectable fetch)
src/lib/premium.ts         Premium/discount + multiplier conversion math
src/lib/brief.ts           Research brief generator
src/lib/recorded-client.ts Offline client backed by the recorded sample
src/app/api/brief/route.ts JSON endpoint: /api/brief?query=...
tests/                     Vitest unit tests (mock/recorded responses)
fixtures/                  Recorded API sample used by tests and offline mode
```

## Status and roadmap

See [STATUS.md](./STATUS.md). Next blocks: web UI with watchlist and deviation alerts, hosted demo, demo video, and the Base Stocks Maxxing Season submission.

## License

MIT — see [LICENSE](./LICENSE).
