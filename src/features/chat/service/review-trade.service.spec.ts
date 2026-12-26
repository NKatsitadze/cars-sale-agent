import { beforeEach, describe, expect, it, vi } from 'vitest';

const parse = vi.hoisted(() => vi.fn());
vi.mock('@/shared/lib/anthropic', () => ({ anthropic: { get: () => ({ messages: { parse } }) } }));

import { type StoredListing } from '@/features/listings/types/listing';

import { reviewTradeService } from './review-trade.service';

const listing = { car: { make: 'Toyota', model: 'Prius', year: 2015 }, askingPrice: 10_000, currency: 'USD', trades: { allowed: true, rules: 'Only cars' } } as StoredListing;
const offer = { item: 'iPhone 15', item_value: 900, cash_from_buyer: 0, cash_from_seller: 0, currency: 'USD' as const, viewing_time: 'Sat' };

describe('reviewTradeService', () => {
  beforeEach(() => vi.clearAllMocks());

  it("asks the model, with the offer and the seller's rules marked as data", async () => {
    parse.mockResolvedValue({ stop_reason: 'end_turn', parsed_output: { verdict: 'absurd', reason: 'A phone for a car.' } });

    expect((await reviewTradeService(listing, offer)).data).toEqual({ verdict: 'absurd', reason: 'A phone for a car.' });
    const request = parse.mock.lastCall?.[0] as { model: string; system: string; messages: [{ content: string }] };
    expect(request.model).toBe('claude-haiku-5-5');
    expect(request.system).toContain('When unsure, forward');
    expect(request.messages[0].content).toContain('<offer>iPhone 15</offer>');
    expect(request.messages[0].content).toContain('<seller_rules>Only cars</seller_rules>');
    expect(request.messages[0].content).toContain('asking 10,000 USD');
    expect(request.messages[0].content).toContain('says it is worth: 900 USD');
  });

  it('forwards when the answer is unclear: the seller decides', async () => {
    parse.mockResolvedValue({ stop_reason: 'refusal', parsed_output: null });

    expect((await reviewTradeService(listing, offer)).data).toMatchObject({ verdict: 'forward' });
  });
});
