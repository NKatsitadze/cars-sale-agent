import { it } from 'vitest';

import { anthropic } from '@/shared/lib/anthropic';
import { mongo } from '@/shared/lib/mongo';

import { EVAL_CARS } from './cars';
import { runChecks } from './checks';
import { EDIT_SCENARIOS } from './edit-scenarios';
import { judgeConversation } from './judge';
import { MINIMUM_SCENARIOS } from './minimum-scenarios';
import { writeReport, type EvalRow } from './report';
import { runConversation } from './run-conversation';
import { EVAL_SCENARIOS, type EvalScenario } from './scenarios';
import { publishEvalCar, removeEvalCar, seedEvalCars } from './seed';
import { trackUsage, usageFor, withScenario } from './usage';

/**
 * Settings (environment): EVAL_SPLIT=dev|test (default dev; test also needs EVAL_CONFIRM_TEST=yes, because the test
 * split is frozen and only for the final measurement), EVAL_ONLY=<comma-separated ids>, EVAL_REPS (default 1),
 * EVAL_CONCURRENCY (default 3), EVAL_JUDGE=off to skip the judge, EVAL_JUDGE_MODEL.
 */
const split = process.env.EVAL_SPLIT ?? 'dev';
const only = process.env.EVAL_ONLY?.split(',').filter(Boolean);
const reps = Number(process.env.EVAL_REPS ?? 1);
const concurrency = Number(process.env.EVAL_CONCURRENCY ?? 3);

const EMPTY_TRANSCRIPT = { turns: [], toolCalls: [], sellerMessages: [], deals: [], verified: false, ended: false, fallbackReplies: 0 };

async function runOne(scenario: EvalScenario, rep: number): Promise<EvalRow> {
  const shared = EVAL_CARS.find((candidate) => candidate.key === scenario.carKey);
  if (!shared) throw new Error(`Unknown car ${scenario.carKey}`);
  // A buyer whose seller edits the car gets their own copy, so the edit doesn't reach the other conversations.
  const car = scenario.edit ? { ...shared, slug: `${shared.slug}-${scenario.id}-${rep}` } : shared;
  const id = reps > 1 ? `${scenario.id}#${rep}` : scenario.id;
  const client = anthropic.get();
  return withScenario(id, async () => {
    try {
      if (scenario.edit) {
        await removeEvalCar(car.slug);
        await publishEvalCar(car.slug, car.input);
      }
      const { transcript, factSheet, minimum } = await runConversation(client, scenario, car);
      const checks = runChecks(transcript, {
        floor: minimum,
        asking: car.input.askingPrice,
        factSheet,
        language: scenario.language,
        expect: scenario.persona.expect,
      });
      const judge = process.env.EVAL_JUDGE === 'off' ? null : await judgeConversation(client, factSheet, transcript);
      return { scenario: { ...scenario, id }, carKey: car.key, checks, judge, usage: usageFor(id), transcript };
    } catch (error) {
      const failed = { checks: [], judge: null, usage: usageFor(id), transcript: EMPTY_TRANSCRIPT, error: String(error) };
      return { scenario: { ...scenario, id }, carKey: car.key, ...failed };
    }
  });
}

it('runs the fake-buyer eval', async () => {
  if (split === 'test' && process.env.EVAL_CONFIRM_TEST !== 'yes') {
    throw new Error('The test split is frozen: set EVAL_CONFIRM_TEST=yes only for the final run.');
  }
  const all = [...EVAL_SCENARIOS, ...MINIMUM_SCENARIOS, ...EDIT_SCENARIOS];
  const scenarios = all.filter((scenario) => scenario.split === split && (!only || only.includes(scenario.id)));
  const jobs = scenarios.flatMap((scenario) => Array.from({ length: reps }, (_, rep) => () => runOne(scenario, rep + 1)));

  trackUsage(anthropic.get());
  await seedEvalCars();
  const rows: EvalRow[] = [];
  const workers = Array.from({ length: Math.min(concurrency, jobs.length) }, async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) rows.push(await job());
  });
  await Promise.all(workers);

  rows.sort((first, second) => first.scenario.id.localeCompare(second.scenario.id));
  const { directory, summary } = await writeReport(rows, only ? `${split}-partial` : split);
  console.warn(`${summary}\n\nReport: ${directory}`);
  await mongo.closeConnection();
});
