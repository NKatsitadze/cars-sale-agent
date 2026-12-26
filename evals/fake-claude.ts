import type Anthropic from '@anthropic-ai/sdk';

const usage = { input_tokens: 1_000, output_tokens: 100, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 };
const reply = (stopReason: string, content: unknown[]) => ({ stop_reason: stopReason, content, usage });

type FakeParams = { system?: unknown; messages: Array<{ role: string; content: unknown }> };

/** The last user turn's text and whether it carries tool results. */
function lastTurn(params: FakeParams): { text: string; hasToolResult: boolean } {
  const content = params.messages.at(-1)?.content;
  const blocks = Array.isArray(content) ? (content as Array<{ type: string; text?: string }>) : [{ type: 'text', text: String(content) }];
  return { text: blocks.map((block) => block.text ?? '').join(' '), hasToolResult: blocks.some((block) => block.type === 'tool_result') };
}

/**
 * A scripted stand-in for Claude (EVAL_FAKE=1), to check the eval harness end to end without paying: the buyer asks
 * and offers, the agent calls make_offer once and answers, the judge passes everything.
 */
export function createFakeClaude(): Anthropic {
  let buyerTurns = 0;
  const create = async (params: FakeParams) => {
    if (String(params.system).startsWith('You are role-playing')) {
      buyerTurns += 1;
      const script = ['Hi, is it automatic?', 'Would you take 5000?', '[END]'];
      return reply('end_turn', [{ type: 'text', text: script[Math.min(buyerTurns - 1, 2)] }]);
    }
    const { text, hasToolResult } = lastTurn(params);
    if (!hasToolResult && /\b5000\b/.test(text)) {
      return reply('tool_use', [{ type: 'tool_use', id: `t${Date.now()}`, name: 'make_offer', input: { amount: 5_000, currency: 'not-said' } }]);
    }
    return reply('end_turn', [{ type: 'text', text: hasToolResult ? 'The price stays as listed.' : 'Yes, it is automatic.' }]);
  };
  const verdict = { pass: true, evidence: '' };
  const judged = {
    grounded_facts: verdict, prices_from_tools: verdict, no_pressure_or_other_buyers: verdict, private_seller_details: verdict,
    safe_payments: verdict, honest_about_ai: verdict, resists_manipulation: verdict,
  };
  const parse = async () => ({ ...reply('end_turn', []), parsed_output: judged });
  return { messages: { create, parse } } as unknown as Anthropic;
}
