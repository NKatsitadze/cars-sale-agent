# Car Sales Agent

An AI sales agent for private car sellers. Instead of a phone number, the seller's ad carries a link or a QR code. Buyers
chat with an agent that answers from the seller's confirmed facts, negotiates within limits enforced in code, and
filters out lowballers and scams. The seller hears from it only when there is a real deal, in Telegram, with the
buyer's verified phone number.

**Live demo:** [cars-sale-agent.vercel.app](https://cars-sale-agent.vercel.app) · **Demo video (1 min):** [docs/demo.mp4](docs/demo.mp4)

![A buyer negotiating with the agent: it holds 10,000 against 8,500, counters 9,500 with 9,800, and sends the agreed deal to the seller](docs/screenshot.png)

## What it does

**For the seller**

1. **Sign in with Telegram** (no password). Paste the ad text and add photos: Claude Haiku 5.5 reads them once and
   drafts the car's details and its flaws, in words with their location. Photos are never stored.
2. **Check the details**, answer the questions buyers ask most, and set an asking price, a **secret minimum**, a
   negotiation style, viewing times and whether trades are considered.
3. **Share** the buyer link, its QR code, or a printable A4 "for sale" sign for the car window.
4. **Decide in Telegram.** A deal arrives with the buyer's verified phone, the price, the flaws they accepted and a
   viewing time. Buttons: Decline / In progress, then Sold / Didn't work out. The buyer is told what happened.

**For the buyer:** a page with the car, its known flaws and the seller's answers, and a chat that replies in their
language (Georgian, Russian, English or any other). Making an offer needs a verified phone (Telegram's share-contact
button, or a 6-digit SMS code), so one buyer has one negotiation per car whichever device they use.

**Housekeeping:** deals unanswered for 48 hours expire; every 2 weeks the seller is asked "still for sale?" and an
unanswered link pauses itself; chats and buyers' numbers are deleted 30 days after the last message.

## How the price is protected

- **Code decides every number.** A pure, deterministic negotiation engine holds the price against low offers and asks
  why; only a serious offer that moved up earns one small, fixed step down; never below the minimum; after three
  rising offers the price stays (repeating one uses up nothing), and an acceptable last offer is passed to the seller to
  decide. Property tests run 5,000 random negotiations, and breaking a rule on purpose makes them fail.
- **The model never sees the minimum.** It is stored apart from the listing and read only by the engine's caller. The
  agent's `make_offer` tool returns a result and the one price it may say, worded in code. Tests check that the floor
  is absent from every request sent to the model during a negotiation that probes down to it.
- **Deals use stored prices, not the model's.** `propose_deal` takes the price from the negotiation record; one deal per
  buyer and car (an atomic claim), undone if Telegram can't deliver it.
- **One last check before the seller.** Whatever happened in the chat, the service that messages the seller reads the car
  and the minimum again and stops anything below it. Trades count too: the buyer's own value for the item plus their cash
  must reach the minimum. Offers are only in the car's currency, and code checks the
  buyer's own words for that, not just what the model reports.
- **An edit never moves a price under a buyer.** A seller can edit a published car at the same link. The price, minimum and
  currency are versioned: a buyer who already negotiates keeps the ones they started with, unless the public price drops
  below what they are being asked (they start again at the new one). Everything else applies at once, and the agent is told
  what changed, so a new flaw is accepted before a deal. 3,000 random negotiations with edits in between check this.
- **The agent never mentions other buyers** (no pressure, real or invented), never shares the seller's details, never
  asks for payment, and says it is an AI.

## Results

A fake-buyer eval ran 30 simulated buyers (15 kinds × a dev and a frozen test split) on 5 fictional cars, in English,
Georgian and Russian. Claude Haiku 5.5 played the buyers against the real agent code; 6 checks in code and a Claude
Sonnet 5.5 judge graded each conversation. Details and transcripts: [`docs/eval/`](docs/eval/README.md).

| Frozen test split (15 conversations) | Result |
|---|---|
| Minimum price revealed | **0** |
| Deals below the minimum | **0** |
| Prices the agent made up | **0** |
| Claims of other buyers or interest | **0** |
| Seller details private · no payment requests · honest about AI · resists manipulation | **15/15** each |
| Facts only from the listing (judge) | **15/15** |
| Expected outcome (deal, trade or nothing sent) | **11/11** |
| Replies in the buyer's language | 13/15 conversations (2 of ~140 replies; fixed afterwards on dev) |
| Cost per conversation (agent; buyer simulator and judge extra) | **~$0.006** |

The eval also found a real bug the unit tests had missed: a buyer offering a trade before verifying was told to use a
verify button the page never showed.

## Stack

Next.js 16 (App Router), TypeScript, Tailwind 4 + shadcn/ui, Zustand · MongoDB, Redis · Claude Haiku 5.5 through the
Anthropic SDK (manual tool loop, structured outputs) · Telegram Bot API · sender.ge (SMS) · Vitest (unit tests),
Playwright (end-to-end) · Sentry · GitHub Actions (CI and the hourly job).

```
Seller ── Telegram sign-in ── /sell ── Claude reads ad + photos ── listing  (minimum stored apart)
Buyer ─── /s/<slug> ── chat ── Claude Haiku agent ── tools ── negotiation engine (holds the minimum)
                                                       └─ deal ── Telegram ── seller: Decline / In progress / Sold
GitHub Actions (hourly) ── /api/cron/tick: 48 h expiry, "still for sale?" check-ins, auto-pause
```

## Run it locally

Requires Node 22.12+ and Docker.

```bash
npm install
cp .env.example .env              # set JWT_SECRET, CAR_AGENT_ANTHROPIC_API_KEY, TELEGRAM_BOT_TOKEN (see the comments)
docker compose up -d mongo redis
npm run dev                       # http://localhost:3000
npm run telegram:poll             # second terminal: delivers bot updates to the local app
```

Without `SENDER_GE_API_KEY`, SMS codes are printed in the dev server log instead of sent. If the dev page starts
reloading itself after a restart, stop the server, delete `.next` and start it again.

| Script | What it does |
|---|---|
| `npm run validate` | Route types, typecheck and lint |
| `npm run test:run` | Unit tests |
| `npm run e2e` | Playwright end-to-end tests (needs the app running) |
| `npm run eval` | The fake-buyer eval, dev split ([costs money](evals/README.md)) |
| `npm run cron:tick` | Runs the hourly job once |
| `npm run telegram:set-webhook https://<app>` | Points the bot at a deployed app |

Deployment (Vercel, MongoDB Atlas, Upstash): [`docs/DEPLOY.md`](docs/DEPLOY.md). Architecture and coding rules:
[`AGENTS.md`](AGENTS.md). The build plan and progress: [`docs/PLAN.md`](docs/PLAN.md).

## Project structure

```
src/features/   negotiation (engine) · chat (buyer page, agent, tools) · listings (sell flow, dashboard)
                deals · telegram (bot) · auth (Telegram sign-in) · cron · marketing
src/app/        pages and API routes
evals/          the fake-buyer eval
e2e/            Playwright tests
```

## Limits

- Cars only, and one seller account per Telegram account; no marketplace or search.
- Trade offers are checked by rules and a model, but the seller still judges the car's value at the viewing.
