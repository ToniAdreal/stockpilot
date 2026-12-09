# Submission Checklist — Base Stocks Maxxing Season (StockPilot)

Prepared 2026-12-09 (round 3). **Nothing here has been submitted.** The X
post is not published and the form is not filled; both wait for the user's
review of the post copy (see `X_POST_DRAFT.md`).

## Deadline

**2026-12-12, 11:59 PM UTC** — Quest Page FAQ: "complete the submission
form by 11:59 PM UTC on December 12, 2026"; Official Rules Sec. 2: the
Quest Period ends December 12, 2026, all times UTC unless the Quest Page
says otherwise.

## What a complete Submission is (Official Rules Sec. 5, read 2026-12-09)

1. A **public post on X** with a video demo of the project explaining how
   it works, tagging **@buildonbase**.
2. The **official Submission Form** linked on the Quest Page
   (https://www.base.org/stocksmaxxing), including a link to the X post,
   the Track(s) entered, and any other information the form requests.
3. Any other requirements in the Track Section (Agentic Stock Finance).

A Submission is not complete until the Sponsor receives the Submission
Form. One Submission per Entrant per Track (Sec. 5). No purchase,
transaction, wallet funding, token holding, or payment is required;
testnet projects are not judged less favorably (Sec. 5).

## The form itself — what could and could not be verified this round

- **Form URL: not captured.** The Quest Page's readable text exposes no
  form URL — the "Submit your project" / "Apply Now" call-to-action is a
  JavaScript-rendered button whose target does not appear in the page
  text. A web search surfaced no official form URL, and an independent
  third-party research note on this Quest likewise reports never having
  seen the final submission form. A direct browser attempt from this
  machine failed at the network layer (tunnel connection error), so the
  live button could not be followed either.
- **Field list: therefore not read off the form.** The list below is what
  Rules Sec. 5(2) says the form requests, plus the fields Sec. 6(2) and
  Sec. 9 imply. The exact field-by-field list (labels, required flags,
  any extra questions) **must be read off the form when it is opened at
  submission time** — open it from the Quest Page after the X post is
  live, and reconcile against this checklist before submitting.
- **Sign-in:** Google Forms normally requires a Google sign-in to save
  progress and respond. Expect to be signed in when filling it; this was
  **not** verified for this specific form because the form could not be
  opened this round.

## Field prep (fill values ready to paste)

| Field (per Rules Sec. 5–6, 9) | Value to enter |
| --- | --- |
| Link to the X post | *Dependency — exists only after the post is published.* Paste the post URL. |
| Track(s) entered | Agentic Stock Finance |
| Project name | StockPilot |
| Project / demo URL | https://toniadreal.github.io/stockpilot/ |
| Code repository | https://github.com/ToniAdreal/stockpilot |
| Video demo | The X post itself carries the video (`demo-video/stockpilot-demo.mp4`, 84.5 s). If the form asks for a separate video URL, use the X post link. |
| Short description | See paste-ready text below. |
| What was built during the Quest Period (Sec. 6(2) asks the form to state this clearly) | The entire project: repository created and built during the Quest Period (rounds 1–3, Dec 2026) — API client, premium math, brief engine, web UI, watchlist, hosted demo, demo video. No pre-existing product was extended. |
| Contact for winner notification (Sec. 9: email or X DM) | The entrant's own email / X handle — fill with the account used for the X post. |

Paste-ready description:

> StockPilot is a read-only research agent for Coinbase tokenized stocks
> on Base. Given a token symbol or contract address, it builds a
> structured research brief from the public, key-less Tokenized Stocks
> API: on-chain supply in tokens and share equivalents, the token-to-share
> multiplier, the Chainlink NAV reference price, and — when the user
> supplies a market quote with its source — the premium or discount
> against NAV. Briefs flag stale or missing NAV values, paused features,
> and deviations of 5% or more, and cite their sources. A watchlist
> tracks each token's latest brief summary and highlights deviation
> alerts. StockPilot never trades, never touches a wallet, and never
> invents a price. TypeScript + Next.js, MIT-licensed, 54 automated
> tests. The hosted demo runs on a clearly labeled recorded snapshot of
> the API; live mode reads the public API directly (in the local server
> build, because the API sends no CORS headers to browsers).

## Order of operations at submission time

1. User approves the X post copy (`X_POST_DRAFT.md`, version A or B).
2. Publish the X post with the demo video attached natively; post the
   repo-link reply.
3. Copy the X post URL.
4. Open the Submission Form **from the Quest Page** (do not trust any
   form URL from a third-party page), read its actual fields, reconcile
   with the prep table above.
5. Fill and submit **before 2026-12-12 23:59 UTC**; save a screenshot or
   the form's confirmation page as the receipt.
