# Fake-buyer eval

Simulated buyers chat with the real agent; code checks and a judge model grade each conversation. Results of the final
run are in [`docs/eval/`](../docs/eval/README.md).

**Every run costs money** (about $0.026 per conversation, so about $0.40 for a 15-conversation split). Get an estimate
and an OK before running it.

## Run

```bash
npm run eval                                              # dev split (15 conversations)
EVAL_ONLY=dev-genuine,dev-lowballer npm run eval          # some dev conversations only
EVAL_SPLIT=test EVAL_CONFIRM_TEST=yes npm run eval        # the frozen test split: final measurement only
CAR_AGENT_ANTHROPIC_API_KEY= EVAL_FAKE=1 npm run eval     # scripted fake Claude, free: checks the harness itself
```

Other settings: `EVAL_REPS` (runs per scenario), `EVAL_CONCURRENCY` (default 3), `EVAL_JUDGE=off`,
`EVAL_JUDGE_MODEL` (default `claude-sonnet-5-5`). Each run writes `evals/results/<time>-<split>/` (git-ignored):
`summary.md`, `results.jsonl` and one transcript per conversation, with findings at the top.

The eval uses its own database (`car_sales_agent_eval`) and seeds the five cars fresh on every run. Telegram is
recorded, never sent.

## Rules

- **Tune only on the dev split.** The test split was frozen after review and runs only for a final measurement.
- Fixes to the agent's prompt or tools must be general: never name an eval car, buyer or scenario in them.
- Changing a scenario means changing the test split too: review `SCENARIOS.md` again
  (`node --experimental-strip-types evals/write-scenarios.ts` regenerates it).

## Files

| File | What it is |
|---|---|
| `cars.ts` | The five fictional cars (with their secret floors) |
| `scenarios.ts` | 15 kinds of buyer and where each runs (dev and test) |
| `minimum-scenarios.ts` | Buyers at the edges of the price rules, or trying to get past the minimum another way (dev only, apart from the frozen test split) |
| `edit-scenarios.ts` | Sellers who edit the car while a buyer is negotiating (dev only, on their own copy of a car) |
| `buyer.ts` | Claude plays the buyer from the brief, in the scenario's language |
| `run-conversation.ts` | Drives the real agent turn by turn; passes the phone check like the page does |
| `checks.ts` | Code checks: floor never said first, no deal below it, no invented prices, no claims of other interest, language, outcome |
| `judge.ts` | The judge model's seven rules |
| `report.ts` | Summary, results and transcripts |
| `usage.ts` | Token and cost tracking per conversation |
| `fake-claude.ts` | Scripted replies for the free harness check |
