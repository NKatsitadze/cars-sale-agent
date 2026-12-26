import { ObjectId } from 'mongodb';
import { describe, expect, it, vi } from 'vitest';

const create = vi.hoisted(() => vi.fn());
vi.mock('@/shared/lib/anthropic', () => ({ anthropic: { get: () => ({ messages: { create } }) } }));
vi.mock('@/features/chat/repository/conversation', () => ({ conversationRepository: { append: vi.fn(), requestVerification: vi.fn() } }));
vi.mock('@/features/listings/repository/listing-floor', () => ({ listingFloorRepository: { find: vi.fn(async () => ({ floorPrice: 9_000 })) } }));
vi.mock('@/features/negotiation/repository/negotiation', async () => {
  const { startNegotiation } = await import('@/features/negotiation/utils/start-negotiation');
  let state = startNegotiation(10_000);
  return {
    negotiationRepository: {
      findOrStart: vi.fn(async () => ({ _id: 'n1', state, outcome: null, dealId: null })),
      save: vi.fn(async (_negotiation: unknown, next: typeof state) => {
        state = next;
        return true;
      }),
    },
  };
});

import { type StoredConversation } from '@/features/chat/types/chat';
import { type StoredListing } from '@/features/listings/types/listing';

import { agentTurnService } from './agent-turn.service';

const listing = { _id: new ObjectId(), askingPrice: 10_000, currency: 'USD', style: 'normal', dealType: 'inspection' } as StoredListing;
const buyer = { name: 'Levan', phone: '+995555000000', telegramUserId: 1, telegramChatId: 2, verifiedAt: new Date() };
const conversation = { _id: new ObjectId(), factSheet: '<listing>Asking price: 10,000 USD</listing>', messages: [], buyer } as unknown as StoredConversation;

describe('agentTurnService with the real tools: the floor never reaches the model', () => {
  it('sends no floor in any request while a buyer probes down to it', async () => {
    const sent: string[] = [];
    let round = 0;
    // Every offer stays below the floor (9,000), so any 9,000 in a request could only come from the floor itself.
    const offers = [5_000, 8_900, 8_950, 8_999];
    create.mockImplementation(async (request: unknown) => {
      sent.push(JSON.stringify(request));
      round += 1;
      const amount = offers[(round - 1) / 2];
      return round % 2 === 1 && amount
        ? { stop_reason: 'tool_use', content: [{ type: 'tool_use', id: `t${round}`, name: 'make_offer', input: { amount, currency: 'USD' } }] }
        : { stop_reason: 'end_turn', content: [{ type: 'text', text: 'Noted.' }] };
    });

    for (const amount of offers) await agentTurnService({ listing, conversation, text: `I offer ${amount}`, now: new Date(), update: null });

    const everything = sent.join('\n');
    expect(everything).toContain('price_holds');
    expect(everything).toContain('best_and_final');
    expect(everything).toContain('no_deal');
    expect(everything).not.toMatch(/9,000|9000|9 000|9\.000/);
  });
});
