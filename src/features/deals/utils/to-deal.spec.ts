import { ObjectId } from 'mongodb';
import { describe, expect, it } from 'vitest';

import { type StoredDeal } from '@/features/deals/types/deal';

import { toDeal } from './to-deal';

describe('toDeal', () => {
  it('keeps what the seller needs and drops internal ids', () => {
    const id = new ObjectId();
    const buyer = { name: 'Levan', phone: '+995555000000', telegramChatId: 2 };
    const stored = {
      _id: id, listingId: new ObjectId(), sellerId: new ObjectId(), negotiationId: new ObjectId(), conversationId: new ObjectId(),
      kind: 'deal', price: 9_800, currency: 'USD', trade: null, viewingTime: 'Sat 11:00', status: 'sent', buyer, createdAt: new Date('2026-12-22T10:00:00Z'),
    } as unknown as StoredDeal;

    expect(toDeal(stored)).toEqual({
      id: id.toString(), kind: 'deal', price: 9_800, currency: 'USD', trade: null, viewingTime: 'Sat 11:00', status: 'sent', buyer, createdAt: '2026-12-22T10:00:00.000Z',
    });
  });
});
