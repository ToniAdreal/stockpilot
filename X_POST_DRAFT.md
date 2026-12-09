# X Post Drafts — StockPilot (Base Stocks Maxxing Season)

**Status: DRAFT — not posted.** The post copy goes to the user for review
first (submission gate from execution package #16). Do not publish from
these drafts without that approval.

Attach the demo video natively to the post:
`demo-video/stockpilot-demo.mp4` (84.5 s, 1280×720, narrated, with burned-in
captions). The video shows recorded (snapshot) demo data and says so on
screen; the market quote used in the demo is labeled "Demo quote
(illustrative)" in the UI itself.

Both versions fit a standard post (lengths below are t.co-adjusted: each
URL counts as 23 characters). The repo link goes in the first reply so the
main post stays within the limit — paste-ready reply text is included.

Facts used (all verified in rounds 1–2, see STATUS.md): read-only research
briefs from the public, key-less Coinbase Tokenized Stocks API; on-chain
supply + multiplier; Chainlink NAV reference; premium/discount only against
a caller-supplied, sourced quote; risk flags; watchlist deviation alerts at
≥ 5%; 54 tests passing; hosted demo runs in recorded mode (labeled
snapshot) because the API sends no CORS headers, live mode works in the
local server build. No user counts, no traction claims — none exist.

---

## Version A — feature-led (275 / 280)

> Meet StockPilot — a read-only research agent for tokenized stocks on Base. One query builds a sourced brief: supply & multiplier, Chainlink NAV, premium/discount vs NAV, risk flags, watchlist deviation alerts. No wallet, no trading. @buildonbase
> Demo: https://toniadreal.github.io/stockpilot/

First reply (repo link):

> Code (MIT, TypeScript + Next.js, 54 tests): https://github.com/ToniAdreal/stockpilot — the hosted demo runs on a labeled API snapshot (recorded mode); live mode reads the public Tokenized Stocks API. Built for the Agentic Stock Finance track.

中文说明：A 版功能向，先报产品名再列功能清单，评审扫读时一眼能对上
Agentic Stock Finance 赛道要求，信息密度优先。

---

## Version B — story-led (273 / 280)

> Tokenized stocks trade 24/7, but a token is not always one share, and quotes drift from NAV unnoticed. So I built StockPilot, a read-only agent that turns the public Tokenized Stocks API into sourced briefs with deviation alerts. @buildonbase
> Demo: https://toniadreal.github.io/stockpilot/

First reply (repo link):

> Code (MIT, TypeScript + Next.js, 54 tests): https://github.com/ToniAdreal/stockpilot — the hosted demo runs on a labeled API snapshot (recorded mode); live mode reads the public Tokenized Stocks API. Built for the Agentic Stock Finance track.

中文说明：B 版故事向，先讲问题（token 不等于一股、报价偏离 NAV 无人察觉）
再讲构建动机，是 build-in-public 叙事，更适合社区传播和 $6,000
build-in-public 奖的口径；功能细节靠视频和 demo 补齐。
