import { AsyncLocalStorage } from 'node:async_hooks';

import type Anthropic from '@anthropic-ai/sdk';

/** $ per million tokens: [input, output]. Cache writes cost 1.25x input, cache reads 0.1x. */
const PRICES: Record<string, [number, number]> = {
  'claude-haiku-5-5': [0.1, 0.5],
  'claude-sonnet-5-5': [2, 10],
};

export type UsageTotals = { calls: number; inputTokens: number; outputTokens: number; costUsd: number };

const scenarioScope = new AsyncLocalStorage<string>();
const totals = new Map<string, UsageTotals>();

/** Cost of one response's usage, in dollars. Unknown models count at Sonnet prices, so an estimate never runs low. */
export function costOf(model: string, usage: Anthropic.Usage): number {
  const [input, output] = PRICES[model] ?? [2, 10];
  const cacheWrite = usage.cache_creation_input_tokens ?? 0;
  const cacheRead = usage.cache_read_input_tokens ?? 0;
  return (usage.input_tokens * input + cacheWrite * input * 1.25 + cacheRead * input * 0.1 + usage.output_tokens * output) / 1_000_000;
}

/** Runs `work` with every Claude call inside it counted against `scenarioId` (also across awaits). */
export function withScenario<T>(scenarioId: string, work: () => Promise<T>): Promise<T> {
  return scenarioScope.run(scenarioId, work);
}

export function recordUsage(model: string, usage: Anthropic.Usage): void {
  const key = scenarioScope.getStore() ?? 'unscoped';
  const current = totals.get(key) ?? { calls: 0, inputTokens: 0, outputTokens: 0, costUsd: 0 };
  const cached = (usage.cache_creation_input_tokens ?? 0) + (usage.cache_read_input_tokens ?? 0);
  totals.set(key, {
    calls: current.calls + 1,
    inputTokens: current.inputTokens + usage.input_tokens + cached,
    outputTokens: current.outputTokens + usage.output_tokens,
    costUsd: current.costUsd + costOf(model, usage),
  });
}

export function usageFor(scenarioId: string): UsageTotals {
  return totals.get(scenarioId) ?? { calls: 0, inputTokens: 0, outputTokens: 0, costUsd: 0 };
}

/**
 * Counts every Claude call the app and the eval make. The SDK methods are replaced by thin wrappers that await the
 * real call and record its usage; callers only ever await the result, so they see no difference.
 */
export function trackUsage(client: Anthropic): void {
  const messages = client.messages;
  const create = messages.create.bind(messages);
  const parse = messages.parse.bind(messages);
  const track = async <R extends { usage: Anthropic.Usage }>(model: string, call: Promise<R>): Promise<R> => {
    const response = await call;
    recordUsage(model, response.usage);
    return response;
  };
  Object.assign(messages, {
    create: (params: Anthropic.MessageCreateParamsNonStreaming) => track(params.model, create(params)),
    parse: (params: Parameters<typeof parse>[0]) => track(params.model, parse(params)),
  });
}
