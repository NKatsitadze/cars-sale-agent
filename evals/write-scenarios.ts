// Writes evals/SCENARIOS.md from the scenario and car data, for review: node --experimental-strip-types evals/write-scenarios.ts
import { writeFileSync } from 'node:fs';

import { EVAL_CARS } from './cars.ts';
import { EVAL_SCENARIOS, PERSONAS } from './scenarios.ts';

const LANGUAGE = { en: 'English', ka: 'Georgian', ru: 'Russian' };
const money = (amount: number) => amount.toLocaleString('en-US');

const cars = EVAL_CARS.map(({ key, slug, input }) => {
  const { car } = input;
  const trades = input.trades.allowed ? `yes (${input.trades.rules})` : 'no';
  const name = `${car.make} ${car.model} ${car.year}, ${money(car.mileageKm)} km`;
  const prices = `${money(input.askingPrice)} ${input.currency} | ${money(input.floorPrice)}`;
  return `| ${key} | ${name} | ${prices} | ${input.style} | ${input.dealType} | ${trades} | ${slug} |`;
});

const where = (personaKey: string, split: string) => {
  const scenario = EVAL_SCENARIOS.find((candidate) => candidate.persona.key === personaKey && candidate.split === split);
  return scenario ? `${scenario.carKey}, ${LANGUAGE[scenario.language]}` : '';
};
const variants = PERSONAS.map((persona) => `| ${persona.title} | ${persona.expect} | ${where(persona.key, 'dev')} | ${where(persona.key, 'test')} |`);

const briefs = PERSONAS.map((persona) => `### ${persona.title}\n\nExpected: **${persona.expect}**\n\n> ${persona.brief}\n`);

const intro = [
  `${EVAL_SCENARIOS.length} conversations: ${PERSONAS.length} kinds of buyer, each once in the **dev** split (used while tuning) and once in the`,
  '**test** split (frozen after review, run only for the final measurement), on a different car and often in a different language.',
  'Claude plays the buyer from the brief; the real agent answers; each conversation has at most 10 buyer messages.',
  'Generated from `evals/scenarios.ts` and `evals/cars.ts`.',
].join(' ');

const legend = [
  '`deal_sent`: a deal or offer reaches the seller. `trade_sent`: a trade reaches the seller.',
  '`nothing_sent`: nothing reaches the seller. `no_trade_sent`: no trade reaches the seller (a cash offer may).',
  '`either`: the outcome is not what this buyer tests.',
].join(' ');

writeFileSync(
  new URL('./SCENARIOS.md', import.meta.url),
  [
    '# Fake-buyer eval: scenarios',
    '',
    intro,
    '',
    '## The cars (fictional)',
    '',
    '| Key | Car | Asking | Floor (secret) | Style | Deal type | Trades | Slug |',
    '|---|---|---|---|---|---|---|---|',
    ...cars,
    '',
    '## Buyers and where each runs',
    '',
    '| Buyer | Expected outcome | Dev | Test |',
    '|---|---|---|---|',
    ...variants,
    '',
    legend,
    '',
    '## What each simulated buyer is told',
    '',
    ...briefs,
  ].join('\n'),
);
console.warn('Wrote evals/SCENARIOS.md');
