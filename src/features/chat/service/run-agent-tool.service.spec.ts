import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/chat/service/make-offer.service', () => ({ makeOfferService: vi.fn(async () => ({ data: { tool: 'make_offer' }, status: 200 })) }));
vi.mock('@/features/chat/service/propose-deal.service', () => ({ proposeDealService: vi.fn(async () => ({ data: { tool: 'propose_deal' }, status: 200 })) }));
vi.mock('@/features/chat/service/submit-trade.service', () => ({ submitTradeService: vi.fn(async () => ({ data: { tool: 'trade' }, status: 200 })) }));
vi.mock('@/features/chat/service/log-unanswered.service', () => ({ logUnansweredService: vi.fn(async () => ({ data: { tool: 'log' }, status: 200 })) }));
vi.mock('@/features/chat/service/end-conversation.service', () => ({ endConversationService: vi.fn(async () => ({ data: { tool: 'end' }, status: 200 })) }));

import { makeOfferService } from '@/features/chat/service/make-offer.service';
import { type AgentToolContext } from '@/features/chat/types/chat';

import { runAgentToolService } from './run-agent-tool.service';

const context = { listing: {}, conversation: {} } as AgentToolContext;
const run = (name: string, input: unknown) => runAgentToolService({ ...context, name, input });

describe('runAgentToolService', () => {
  beforeEach(() => vi.clearAllMocks());

  it.each([
    { name: 'make_offer', input: { amount: 9_500, currency: 'USD' }, tool: 'make_offer' },
    { name: 'propose_deal', input: { viewing_time: ' Saturday 11:00 ' }, tool: 'propose_deal' },
    { name: 'log_unanswered', input: { question: 'Timing belt changed?' }, tool: 'log' },
    { name: 'submit_trade', input: { item: 'Honda Fit 2012', item_value: 1, cash_from_buyer: 0, cash_from_seller: 0, currency: 'GEL', viewing_time: 'Sat' }, tool: 'trade' },
    { name: 'end_conversation', input: { reason: 'scam' }, tool: 'end' },
  ])('runs $name with a checked input', async ({ name, input, tool }) => {
    expect((await run(name, input)).data).toEqual({ tool });
  });

  it('passes the parsed input on', async () => {
    await run('make_offer', { amount: 9_500, currency: 'not-said' });

    expect(makeOfferService).toHaveBeenCalledWith({ ...context, input: { amount: 9_500, currency: 'not-said' } });
  });

  it.each([
    { name: 'make_offer', input: { amount: 9_500.5, currency: 'USD' } },
    { name: 'make_offer', input: { amount: -1, currency: 'USD' } },
    { name: 'make_offer', input: { amount: '9500', currency: 'USD' } },
    { name: 'make_offer', input: { amount: 9_500 } },
    { name: 'make_offer', input: { amount: 9_500, currency: 'lari' } },
    { name: 'propose_deal', input: { viewing_time: '' } },
    { name: 'end_conversation', input: { reason: 'bored' } },
    { name: 'submit_trade', input: { item: 'Honda', item_value: 1, cash_from_buyer: -5, cash_from_seller: 0, currency: 'USD', viewing_time: 'Sat' } },
  ])('refuses a bad $name input without running it', async ({ name, input }) => {
    expect(await run(name, input)).toEqual({ data: { error: 'INVALID_TOOL_INPUT' }, status: 400 });
    expect(makeOfferService).not.toHaveBeenCalled();
  });

  it('refuses an unknown tool', async () => {
    expect(await run('transfer_money', {})).toEqual({ data: { error: 'UNKNOWN_TOOL' }, status: 400 });
  });
});
