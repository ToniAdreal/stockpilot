# StockPilot — Status

Last updated: 2026-12-09 (build round 3: demo video + X drafts + submission checklist)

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

## Round 2 — Web UI + hosted demo: DONE

- [x] Brief lookup page (`/`, `src/components/BriefLookup.tsx` + `BriefView.tsx`)
  - query by symbol / bare ticker / contract address; live or recorded mode;
    optional market price + source; renders the full structured brief
    (on-chain metrics, NAV per token and per share, premium/discount,
    risk flags, source citations, disclaimer)
  - recorded data is badged "Recorded demo data (snapshot, not live)" in the
    UI; a deviation ≥ 5% gets an alert badge next to the brief title
- [x] Watchlist page (`/watchlist`, `src/components/Watchlist.tsx`)
  - local list persisted in browser localStorage (`src/lib/watchlist.ts`):
    add (from the lookup page or directly), remove, per-entry refresh that
    re-runs the brief with the entry's stored mode and quote; each entry
    shows the latest brief summary (NAV/token, NAV/share, deviation, risk
    count); entries deviating ≥ 5% are highlighted with an alert badge
- [x] Static export for GitHub Pages (`npm run build:pages`)
  - Tradeoff (chosen per plan): `/api/brief` is a dynamic route and cannot
    be statically exported, so `scripts/build-pages.mjs` parks
    `src/app/api` for the export build and restores it after; the server
    build (`npm run build`) keeps the route untouched
  - In the static build, briefs are generated in the browser
    (`src/lib/brief-client.ts`): recorded mode runs the engine against the
    bundled fixture and always works; live mode calls the API directly
    from the browser, but the API sends **no CORS headers** (verified
    2026-12-09: GET with an `Origin` header returns no
    `Access-Control-Allow-Origin`), so browsers block it and the UI
    surfaces that explanation. Live data works in the local server build,
    where `/api/brief` proxies server-side
  - Export uses `basePath: /stockpilot` + `trailingSlash`, and
    `public/.nojekyll` so Pages serves the `_next` assets
- [x] Public GitHub repo **https://github.com/ToniAdreal/stockpilot**
  (README, MIT LICENSE, topics: stockpilot, base, tokenized-stocks,
  ai-agent, research); `main` pushed
- [x] Hosted demo **https://toniadreal.github.io/stockpilot/** — the
  `out/` export is published from the `gh-pages` branch (commit e2ba6f9);
  Pages build status "built"

## Round 3 — Demo video + X drafts + submission checklist: DONE

- [x] Demo screenshots (`video-assets/`, captured from the local static
  export with a headless browser, 1600×900)
  - `01-lookup-form.png` — lookup form filled (ANTc, recorded mode,
    market price 127.69, quote source "Demo quote (illustrative)")
  - `02-brief-overview.png` — ANTc brief: recorded-data badge, red
    "Deviation alert: +10.00% vs NAV (≥ 5%)" badge, on-chain metrics
  - `03-brief-premium-risks.png` — NAV $116.085, premium/discount section
    (+10.00% premium, quote source shown), risk flag text, sources
  - `04-watchlist.png` — watchlist with ANTc highlighted as a deviation
    alert (+10.00%) and SANc listed without a deviation (no NAV
    published, 3 risk flags)
- [x] Demo video `demo-video/stockpilot-demo.mp4` — **84.5 s, 1280×720,
  30 fps, H.264 + AAC, 2.5 MB** (ffprobe-verified; frames spot-checked).
  Seven segments: title card → problem card → lookup form → brief
  overview → premium/risk flags → watchlist → closing card with demo
  and repo URLs. English narration (edge-tts, en-US-GuyNeural) plus
  burned-in captions on every screenshot segment. Demo data is recorded
  and labeled as such on screen; the demo quote is labeled illustrative.
- [x] X post drafts (`X_POST_DRAFT.md`) — two versions, both within the
  280-character limit (t.co-adjusted): A feature-led (275), B story-led
  (273); repo link prepared as a first-reply text. **Draft only — the
  post goes to the user for review before publishing.**
- [x] Submission checklist (`SUBMISSION.md`) — entry mechanics re-checked
  against the Official Rules (Sec. 5–6) and the Quest Page FAQ on
  2026-12-09; deadline confirmed as **2026-12-12, 11:59 PM UTC**.
  Paste-ready field values and description included. **Form caveat:**
  the Submission Form's own URL and exact field list could not be read
  this round — the Quest Page exposes no form URL in its readable text
  (the CTA is a JS-rendered button), web search found no official form
  URL, and a direct browser attempt from this machine failed at the
  network layer. The exact fields must be read off the form when it is
  opened from the Quest Page at submission time; SUBMISSION.md carries
  the Rules-based field prep for that moment.

## Verification (all run 2026-12-09, this machine)

### Round 2

- `npm test` — **54/54 tests pass** (4 files: premium 15, api-client 15,
  brief 9, watchlist 15 — watchlist add/remove/dedupe, summary extraction
  from real recorded briefs, deviation-alert thresholds incl. the exact
  5% boundary, storage round-trip and corruption handling), fully offline
- `npm run build` — **passes** (server build: `/` and `/watchlist` static,
  `/api/brief` dynamic, type check clean)
- `npm run build:pages` — **passes** (static export to `out/`: `index.html`,
  `watchlist/index.html`, `.nojekyll`; `src/app/api` restored afterwards)
- Local serve check of the export under the `/stockpilot` prefix:
  `/`, `/watchlist/`, and the JS chunks all HTTP 200, and the HTML contains
  the rendered lookup UI (form labels, "Build research brief" button)
- Live demo check (fetched over HTTPS after the Pages build finished):
  `https://toniadreal.github.io/stockpilot/` → HTTP 200 with the rendered
  app UI in the HTML; `/watchlist/` → HTTP 200; a referenced
  `_next` JS chunk → HTTP 200. (Checked at HTTP/markup level from this
  machine; no interactive browser session was used.)

### Round 1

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

1. User reviews the X post copy (`X_POST_DRAFT.md`, version A or B) —
   do not publish without that approval
2. Publish the X post with the demo video attached, copy the post URL,
   then open the Submission Form from the Quest Page, read its actual
   fields against `SUBMISSION.md`, fill and submit before
   **2026-12-12 23:59 UTC**; keep the confirmation as the receipt

## Blockers

- None for the build. The API needs no key and no account; the GitHub repo
  and Pages site are live.
- Static-demo limitation (not a blocker): live mode cannot fetch from the
  browser on the Pages site because the Tokenized Stocks API sends no CORS
  headers; recorded mode is the working demo path there, and live mode
  works in the local server build.
- Submission-side gates (unchanged from execution package #16): the X post
  needs the user's review/approval before publishing; the Google form can
  only be filled after the X post exists. The form's URL/fields were not
  readable in round 3 (see the Round 3 note and `SUBMISSION.md`) — read
  them off the form itself at submission time.
