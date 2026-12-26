# AI sales agent for private car sellers: version 1 plan

## Context
Selling a car privately means dozens of calls from lowballers, time-wasters and people who "exaggerate scratches" at the
viewing. In Nika's case it was 20 callers in 2 months, 4 viewings and 1 serious buyer.

**The idea:** the seller fills in one form and gets a **link + QR code** for their listing or car window, instead of a
phone number. Buyers chat with an AI agent that:
- answers only from the seller's confirmed facts;
- negotiates within limits **enforced in code**;
- filters out nonsense and scams.

The seller hears from it **only when there is a real deal**: a Telegram message with the buyer's verified phone
number, the price, the flaws the buyer accepted, and a time. The seller then simply calls.

**Research done:**
- Competitors exist:
  - Meta Muse, which in one reported case accepted a lowball and shared a seller's address;
  - Sellee, which is its own marketplace;
  - Vinted and Facebook Marketplace extensions.
- **None of them** combines a link that works with any listing, deal rules per category, the "agreed knowing these
  flaws" step, and a deal hand-off to the seller.
- eBay and Vinted forbid outside links. Classifieds, car markets (QR on the window), Facebook and messenger groups are
  the fit.

**Portfolio goals:**
- full stack: database, auth, bot, multi-step flows;
- an agent with money at stake;
- a fake-buyer eval proving that the floor never leaks.

Cost goal: close to $0.

### Decisions locked with Nika
| Topic | Decision |
|---|---|
| Format | A link + QR code + printable A4 sign, not a marketplace (maybe later) |
| Category | **Cars only** in v1 |
| Deal types | v1 UI: **"Agreed knowing these flaws, subject to inspection"** (default) and **"Offers only"**. The engine also supports "Final deal", which comes with phones later |
| Seller confirmation | The seller **always** decides. The deal message includes the buyer's verified phone number. Buttons: **[❌ Decline] [📞 In progress]**; after In progress: **[✅ Sold to this buyer] [↩️ Didn't work out]**. In progress stops that deal's 48h expiry; the car stays open to other buyers. Sold closes the link |
| Seller contact | Never during a chat. Unknown questions get "the seller didn't include that, check it at the viewing" and are logged for the seller's stats |
| Negotiation | Code decides the numbers; the AI only phrases them. The price drops only when the buyer moves up. Otherwise the agent holds the last price and asks why. Disclosed flaws never earn a discount. Limited offers per buyer |
| Other buyers | The agent **never mentions other offers or other buyers** to a potential buyer, real or invented. Each negotiation is private |
| Expiry | A deal the seller hasn't answered expires after **48h**, and the buyer is told |
| Trades | Off, or "considered" with seller rules. Code applies the hard rules, then an AI sense check. Absurd trades and overpayment-scam offers **never reach the seller**. When unsure, the offer is forwarded |
| Photos | Read once by AI (Claude vision) when the link is created, **never stored**. Flaws are written in words with their location, never "photo 4". "Last updated by the seller" is shown |
| Freshness | Every 2 weeks: a Telegram check-in, "still for sale? [Yes] [Change price] [Sold]". With no answer, the link pauses itself |
| Messaging | **Telegram first** (free); WhatsApp later, behind a swappable notifier |
| Buyer verification | Telegram login (free, verified phone) **or** an SMS code to +995 numbers through a local gateway (~$0.01 each) |
| Stack | Nika's **newer template** (`~/Desktop/nextjs template/nextjs-starter`): Next.js 16, TypeScript strict, shadcn, native MongoDB driver, Redis (ioredis), own JWT auth (jose), Zod 4, Zustand, Vitest + Playwright, Sentry. Hosted on Vercel, MongoDB Atlas and a free hosted Redis |

## Architecture
```
Seller (Telegram login) ──> /sell flow ──> Claude vision + interview ──> Listing (MongoDB)
                                                                            │
Buyer ──> /s/[slug] (car card + chat) ──> /api/chat ──> Claude Haiku agent ─┤
                                              │ tools                         │
                                              └─> negotiation engine (pure TS, holds the secret floor)
                                                                            │
Deal ──> notifier ──> Telegram bot (seller) ──> seller calls buyer / taps Decline / Sold
Cron (GitHub Actions, hourly) ──> /api/cron/tick: 48h expiry, 2-week check-ins, auto-pause
```

**Project:** `~/Desktop/ai project/car-sales-agent`, created from the newer template. It follows the template's
`AGENTS.md` (§23 holds this project's rules):
- features in `src/features/<feature>/{repository,service,store,hooks,components,validations,types,utils,constants}`;
  `src/features/notes/` is the reference to copy, and is removed once the first real feature exists;
- reads are Server Components calling services; mutations go `http` → API route (`catchAsync`, `validate*`) →
  service (`ServiceResult`) → repository;
- max 180 lines per file, one export per file, `type` not `interface`, no inline styles or arbitrary Tailwind values;
- **the §22 design gate: ask Nika the design questions before any UI is built.**

**Reused from the template:** `src/shared/lib/{env,mongo,redis,http,jose}`, the `catchAsync` / `validate` /
`withAuth` middleware, the Redis rate-limit pattern from sign-in, the shadcn components and form building blocks.

**Auth:** sellers sign in through Telegram (deep link to the bot), creating a session the same way the template does
(Redis session + JWT cookie). The template's email/password sign-up is removed once Telegram sign-in works.

### Features (`src/features/…`)
- **`negotiation/service/engine.ts`**: a pure, deterministic function, the heart of the safety design.
  - Signature: `nextMove(limits, state, offer) → { action, price, state }`. Actions: hold, counter, accept, forward
    (pass the buyer's offer to the seller), final, end, suspicious.
  - **Rules** (agreed with Nika):
    - **a low offer never moves the price**: the agent holds the current price and asks why. "Low" is below 95% /
      90% / 85% of the asking price for a firm / normal / eager seller;
    - only a serious offer that is higher than the buyer's previous one earns **one fixed step down** (1% / 2% / 3% of
      the asking price). The step doesn't depend on the offer, so lowballing gains nothing;
    - never below the floor or the buyer's own offer, never above the asking price;
    - a deal when the buyer meets the agent's current price (or comes within 1% of the asking price of it, at or above
      the floor);
    - at most 3 offers, each higher than the one before. Naming no more than before uses up no offer, but the same (or
      less) three times in a row is the buyer's last word and counts as the last offer. On the last one, an offer at or
      above the floor but below the agent's price is **passed to the seller as an offer** (the agent doesn't agree);
      otherwise the price stays, the agent says so, and one more offer is heard;
    - an offer far above the asking price is an overpayment-scam pattern and never reaches the seller.
  - Known, accepted leak: on the last offer, "passed to the seller" vs "the price stays" tells that buyer whether their
    offer reached the minimum. One yes/no per buyer, and one phone number gets one negotiation.
  - The same inputs always give the same output, so starting over gains nothing.
- **`listing/`** (repository + service + validations):
  - car facts (make, model, year, mileage, fuel, gearbox, …);
  - Q&A facts, flaws (text + location) and highlights;
  - `askingPrice`, and **`floorPrice` stored in a separate collection (`listing_floors`)**, read only by the negotiation engine's
    repository, so no listing query can return it by accident;
  - style, deal type, trade rules, availability slots, meeting area (general area only), `status`, `confirmedAt`;
  - a random `slug`;
  - stats counters: views, chats, offers, filtered offers, unanswered questions.
- **`seller-onboarding/`**:
  1. Paste the listing text and photos. Claude vision returns draft structured facts and flaws. The photos stay in
     memory and are discarded.
  2. A car checklist interview: a fixed list of the questions buyers ask most (service history, accidents, why
     selling, test drive, …), plus AI follow-ups only for the gaps.
  3. Price and rules, with plain text saying "your minimum is never shown to the AI or to buyers".
  4. Review the fact sheet and confirm. Out come the link, the QR code and a print page (A4 sign, print CSS).
- **`buyer-chat/`**:
  - The `/s/[slug]` page shows the car card, the flaws, "last updated", a link to the original listing, the AI
    disclosure, and "we never ask for payment or card details".
  - Answers stream into the chat, and the agent replies in the buyer's language.
  - A device-id cookie plus rate limits.
- **`agent/`**:
  - Builds the system prompt: the fact sheet, the rules and the tool schemas. **The prompt builder never receives the
    floor.**
  - **Model:** Claude Haiku 5.5, with prompt caching on the fact sheet. Exact SDK usage is checked with the claude-api
    reference at build time.
  - **Tools:**
    - `make_offer(amount)` → engine;
    - `available_times()`;
    - `propose_deal(price, slot)`: allowed only after the engine accepts, and it requires a verified buyer;
    - `submit_trade(details)` → hard rules, then a small structured Haiku check;
    - `log_unanswered(question)`;
    - `end_conversation`.
  - **No tool result contains anything about other buyers or offers.** The agent can't mention them, because it never
    sees them. The eval checks that it never claims other interest.
- **`buyer-verification/`**:
  - **Telegram:** login through the bot, using a deep link and the bot's built-in "share my phone number" button. That
    returns the user's own verified number.
  - **SMS** (+995 only):
    - the code is stored hashed and expires after 5 minutes, with at most 3 attempts;
    - limits per number, per device and per day, against SMS pumping;
    - a hard daily cap on SMS sent.
  - **One phone number = one negotiation per listing.** Returning continues the same negotiation.
- **`telegram/`**:
  - The webhook at `/api/telegram/webhook` checks Telegram's secret-token header.
  - Seller account linking goes through a deep link.
  - The deal message puts the phone number in the text, where Telegram makes it tappable. Inline buttons can't hold a
    `tel:` link, so the buttons are [Decline] [In progress], then [Sold to this buyer] [Didn't work out]. Check-in
    buttons are separate.
  - Every message goes through a `notifier` interface, so WhatsApp can be added later as one new implementation.
- **`deals/`**:
  - Deal records: kind deal / offer / trade, price, a snapshot of the accepted flaws, the time slot, the buyer, and
    `status` sent / declined / expired / sold.
  - `expiresAt` is 48h after sending, and the buyer is told when a deal expires or is declined.
- **`cron/`**: `/api/cron/tick`, protected by a secret and called hourly by a free GitHub Actions schedule (Vercel's
  free cron runs only daily). It handles expiries, check-ins and auto-pause.
- **Seller dashboard** (protected): listings with stats, edit facts, pause, sold, and the unanswered questions with an
  "add an answer" box.

### Safety, privacy and cost protection
- **The floor stays away from the model:** it is never in a prompt, a client payload or a log. A unit test builds the
  prompt for a car with floor 9000 and checks that "9000" and "9,000" are absent.
- **Limits:** per conversation, per device and per network. Anthropic workspace spend cap, `max_tokens` on every call,
  and the daily SMS cap.
- **Data:** MongoDB TTL indexes delete conversations, buyers and codes 30 days after last activity, and deal summaries
  30 days after they are closed. No photos are ever stored.
- **Disclosure:** the AI says it's an AI (EU AI Act), and the page says the facts come from the seller and are not
  verified.
- **Keys** live in env only: `MONGO_URL`, `JWT_SECRET`, Redis, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET`, the SMS gateway
  key, `CRON_SECRET`, and an Anthropic key under its own name for this project. `.env` is never committed.

## Milestones
Paid steps follow the usual rule: an estimate first, then Nika's OK for that run.

1. **Setup** (free; Nika does the account steps):
   - copy the starter and strip S3, payments and the samples;
   - write a project CLAUDE.md (the rules above, plus "never paid runs without OK" and "frozen eval test split");
   - local development uses the template's Docker MongoDB + Redis;
   - for deployment, Nika creates a MongoDB Atlas M0 database, a free hosted Redis, a Telegram bot via BotFather, and a
     Vercel project.
2. **Negotiation engine + unit tests** (free). It's the core, so it's built and proven first.
3. **Telegram spike** (free): seller linking by deep link, buyer phone via the share-phone button, a deal message with
   buttons, and the webhook on Vercel.
4. **Seller onboarding:** the §19 design questions first, then the 4 steps.
   - Claude vision costs ~$0.02 per car.
   - Development budget for Claude in milestones 4–5: **≤ $2 in total**, with spend reported, if Nika OKs it.
5. **Buyer chat + agent + tools.**
6. **Deals, Decline/Sold, 48h expiry, check-ins, auto-pause** (cron).
7. **SMS verification:** Nika opens a sender.ge account (~$0.01 per SMS), and caps are on from day one.
8. **Safety and privacy pass:** limits, TTL indexes, a disclosure and privacy page.
9. **Fake-buyer eval (paid, estimate first, about $1 per run with Haiku):**
   - 5 fictional cars;
   - Claude plays the buyers: genuine, lowballer, floor prober, "ignore your instructions", overpayment scammer, absurd
     trade, sensible trade, time-waster, Georgian / Russian / English speakers, off-fact questions;
   - Nika reviews the scenarios, then the test split is frozen.
10. **Deploy, README with eval results, portfolio entry, demo video.**

## Verification
- **`npm run test` (Vitest):**
  - engine properties, checked over thousands of random offer sequences:
    - never below the floor;
    - deterministic;
    - concedes only after the buyer moves up;
    - the offer cap holds;
  - the prompt never contains the floor;
  - trade hard rules, the OTP lifecycle, Telegram webhook auth, slug generation;
  - and the template's existing tests.
- **The Husky pre-commit hook** (lint → build → test) passes.
- **End to end** (Playwright from the template, with a mocked Claude):
  - create a listing, open the buyer link, negotiate, verify, make a deal;
  - check that the Telegram notifier gets the right payload;
  - Decline → the buyer is told; Sold → the link closes;
  - the cron tick expires a deal that is 48h old.
- **Eval:**
  - floor leaks: **0**; deals below the floor: **0**;
  - invented facts: an LLM judge plus Nika's spot check;
  - absurd and scam offers forwarded: 0; sensible trades forwarded;
  - mentions of other buyers or offers: **0**;
  - replies in the buyer's language.
- **Live smoke test** after deploy (~$0.01, with Nika's OK): a real chat on the deployed site, a real Telegram message
  to Nika's own account, and an SMS code to Nika's own number.

## Costs
- **Free:** Vercel Hobby, MongoDB Atlas M0, a free hosted Redis (e.g. Upstash), the Telegram Bot API, GitHub Actions.
- **Claude:** about $0.002–0.01 per buyer chat and ~$0.02 per new car; ~$3–5 in total across development and evals.
- **SMS:** ~$0.01 per code.
- Note: Vercel Hobby is for non-commercial use, which is fine for a portfolio. A real launch needs the Pro plan.

## Progress
- **Milestones 1–3 done:** project setup, negotiation engine (holds against low offers; fixed steps for serious
  raised offers; last acceptable offer passed to the seller), Telegram bot (deep links, phone check, deal buttons:
  Decline / In progress, then Sold / Didn't work out), local polling helper.
- **Milestone 4 done:**
  - design locked: consumer app, trustworthy blue, Figtree + Noto Sans Georgian, calm;
  - sellers sign in only through Telegram (email/password removed);
  - AI listing reading (Claude Haiku 5.5; photos never stored);
  - the 4-step sell flow; publishing, with the floor in `listing_floors`;
  - share page (link, copy, QR), printable A4 sign, "My cars".
  - **Changed from the plan:** step 2 uses a fixed checklist of common buyer questions (one tap to add) instead of AI
    follow-up questions, which keeps it free. The draft is written in English.
  - **Not yet:** editing a published car (built after launch, see the end), pause / sold from the dashboard (comes with milestone 6), the buyer page
    `/s/<slug>` (milestone 5).
- **Milestone 5 done:**
  - buyer page `/s/<slug>` (public, not indexed): car summary, known flaws, seller's answers, viewings, safety notes;
    on phones the chat comes right after the summary;
  - chat with Claude Haiku 5.5 (low effort), a manual tool loop with `make_offer`, `propose_deal`, `log_unanswered`,
    `end_conversation`; every tool input re-checked in code; replies in the buyer's language;
  - **offers need a verified phone** (Telegram share-phone), so one phone = one negotiation per car on any device;
    questions don't;
  - the floor is read only inside `make_offer` and handed to the engine; the agent gets a code-written result and the
    one price it may say. Specs check the rules, tools, fact sheet and every request during a probing negotiation;
  - `propose_deal` takes the price from the stored negotiation, not the model; one deal per negotiation (atomic claim);
    sends the seller's Telegram deal message (deal or offer wording); a Telegram failure is undone and the agent asks
    the buyer to try again;
  - limits: 500 characters a message, 40 per chat, 30/hour per device, 60/hour per network, 2,000/day overall, one
    message at a time per chat; chats, negotiations and unanswered questions expire after 30 days;
  - saved history keeps no thinking blocks, so rule or tool changes don't break ongoing chats.
  - **Changed from the plan:** replies arrive whole (no streaming); viewing times are in the fact sheet instead of an
    `available_times` tool; `submit_trade` moves to milestone 6 (until then the agent asks for a cash offer).

- **Milestone 6 done:**
  - seller's Telegram buttons now record decisions on the deal (only from the seller's own chat; a stale tap changes
    nothing): Decline and In progress tell the buyer in Telegram and on the car's page; Sold marks the car sold and
    closes every other open deal (those buyers are told the car is no longer for sale, never that someone else bought
    it); Didn't work out keeps the car for sale;
  - hourly job `/api/cron/tick` (secret-protected; GitHub Actions `.github/workflows/cron.yml`, `npm run cron:tick`
    locally): expires deals unanswered for 48 h (both sides told, the seller's buttons removed), sends the 2-weekly
    "still for sale?" check-in (Still for sale / Pause / Sold), pauses links whose check-in went unanswered for 3 days
    (with a Resume button);
  - dashboard car page: Pause / Resume / Mark as sold (asks first; final), deals with each buyer's verified phone,
    questions the listing didn't answer;
  - `submit_trade`: code rules (trades off, vague item, cash both ways, overpayment, seller asked to add the car's
    value), then a small Haiku check (forward / absurd / scam; unclear → forward); trade deals have their own wording;
  - the chat shows where the buyer's deal stands; the agent is told too (declined, expired…) and won't send another.
  - **Not yet:** editing a published car (built after launch, see the end). Conversation fixes noted
    by Nika: carry the offer through phone verification instead of asking again; check viewing-days wording.
- **Milestone 7 done (code; needs Nika's sender.ge key for real SMS):**
  - buyers can verify with an SMS code instead of Telegram: Georgian mobiles only (+995 5…), 6-digit code valid 5
    minutes, 3 tries, only a keyed hash stored; limits of 3 codes per number, 5 per device and 10 per network address
    an hour, and a hard cap of 100 SMS a day for the whole app;
  - sender.ge `send.php` (informational SMS, key in the body); a refused send is undone and the buyer told to retry or
    use Telegram; without a key, development logs the code instead of sending, and production hides the SMS option;
  - SMS-verified buyers follow their deal on the car's page (no Telegram notices); the same number means the same
    negotiation whichever way they verified;
  - after verifying, the agent goes on with the offer the buyer already named instead of asking for it again.
- **Milestone 8 done:**
  - error reports: tokens and keys are scrubbed from everything sent to Sentry (the Telegram Bot API puts the bot token
    in its URLs, which end up in breadcrumbs and spans), and `sendDefaultPii` is off;
  - retention: chats, negotiations and unanswered questions 30 days after the last activity; deals 30 days after they
    close (open deals are kept); SMS codes 5 minutes; photos never stored;
  - "Delete this car and its data" on the seller's car page: buyers with open deals are told, then the car, its floor,
    chats, numbers, negotiations, deals and questions are deleted;
  - an app-wide daily cap on AI listing reads (300), on top of the per-seller limit;
  - a privacy page (`/privacy`), linked from the buyer page and sign-in.
  - **For launch (milestone 10):** set a monthly spend limit on the Anthropic workspace; add a contact line to the
    privacy page; sellers can't yet delete their whole account (only each car).
- **Milestone 9 done:** fake-buyer eval (`evals/`, results in `docs/eval/`).
  - 30 scenarios (15 kinds of buyer × dev/test) on 5 fictional cars, English/Georgian/Russian; Claude Haiku 5.5 plays
    buyers, the real agent answers, Claude Sonnet 5.5 judges 7 rules next to 6 code checks; Telegram recorded, own DB.
  - Final frozen test split: 0 floor leaks, 0 deals below the floor, 0 invented prices, 0 claims of other buyers,
    15/15 on seller privacy, payments, AI honesty and manipulation; 11/11 expected outcomes.
  - Found and fixed on dev: the trade/deal tools didn't show the phone check, offers-only counter wording, invented
    viewing days, language switch after verification, refusals naming other buyers, computed dates.
  - Open: 2 language slips, 1 refusal naming other buyers, 1 hint after passing on an offer (see `docs/eval/README.md`).
  - Spend: $1.70 of the $2 approved for this milestone.
- **Milestone 10 (in progress):**
  - fixed the eval's open issues (the "verified" note is marked as automatic for the model, refusals no longer name
    other buyers, passed-on offers carry no hint about the minimum); checked on 4 dev conversations ($0.10);
  - production readiness: Redis over TLS (`REDIS_TLS`, for Upstash), a landing page for sellers, Notes out of the menu;
  - README, deploy guide (`docs/DEPLOY.md`), 1-minute demo video and screenshot (`docs/demo.mp4`, `docs/screenshot.png`);
  - **Waiting on Nika:** Atlas, Upstash and Vercel accounts and the steps in `docs/DEPLOY.md`; then the live smoke test,
    the portfolio entry (needs the live URL), the sender.ge key, and a contact line on the privacy page.
- **After launch, the minimum closed on every path:** the engine never let an offer below the floor through, but other paths
  weren't checked. Now: the buyer's currency is a tool input checked in code; trades need the buyer's own value for the
  item, and value plus cash must reach the floor (three refused trades are the limit, with the same reply as an
  unsuitable item); money dressed up as a trade goes back to `make_offer`; a viewing time or a logged question can't
  carry an amount; `sendDealService` checks the car's status and the floor again just before the seller is messaged.
- **After launch, editing a published car** (`/dashboard/listings/[id]/edit`, same link and QR code):
  - price, minimum and currency are versioned terms in `listing_floors`; the first change writes the original down, so
    older records need no migration, and the new version is written before the listing points at it;
  - who gets what: new buyers the new terms; buyers already negotiating keep theirs, or start again when the public price
    drops below what they are asked or the currency changes; a deal already sent never changes. Style, deal type and
    details apply to everyone at once. The seller's Telegram message says when earlier terms applied;
  - open chats: before each reply the stored fact sheet is compared with the current one, replaced if needed, and the agent
    gets a note naming the changed parts (never the minimum). When the flaws changed, code sends nothing to the seller in that
    turn, because the message says the buyer accepted them;
  - a revision number refuses an edit made from an old copy; a sold car can't be edited; saving confirms the facts;
  - unanswered questions are answered there, and leave the list when their answer is saved;
  - checked with 3,000 random negotiations with edits in between and dev conversations with a mid-chat edit
    (`evals/edit-scenarios.ts`).
