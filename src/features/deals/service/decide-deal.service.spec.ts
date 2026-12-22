import { ObjectId } from 'mongodb';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/auth/repository/user', () => ({ userRepository: { findById: vi.fn() } }));
vi.mock('@/features/chat/repository/conversation', () => ({ conversationRepository: { setDealStatus: vi.fn() } }));
vi.mock('@/features/deals/repository/deal', () => ({ dealRepository: { findById: vi.fn(), transition: vi.fn() } }));
vi.mock('@/features/deals/service/notify-buyer.service', () => ({ notifyBuyerService: vi.fn() }));
vi.mock('@/features/listings/repository/listing', () => ({ listingRepository: { findById: vi.fn() } }));
vi.mock('@/features/listings/service/change-listing-status.service', () => ({ changeListingStatusService: vi.fn() }));

import { userRepository } from '@/features/auth/repository/user';
import { type StoredUser } from '@/features/auth/types/user';
import { conversationRepository } from '@/features/chat/repository/conversation';
import { dealRepository } from '@/features/deals/repository/deal';
import { notifyBuyerService } from '@/features/deals/service/notify-buyer.service';
import { type DealDecision, type StoredDeal } from '@/features/deals/types/deal';
import { listingRepository } from '@/features/listings/repository/listing';
import { changeListingStatusService } from '@/features/listings/service/change-listing-status.service';
import { type StoredListing } from '@/features/listings/types/listing';

import { decideDealService } from './decide-deal.service';

const deal = { _id: new ObjectId(), sellerId: new ObjectId(), listingId: new ObjectId(), conversationId: new ObjectId(), status: 'sent' } as StoredDeal;
const listing = { _id: deal.listingId, status: 'active', car: { make: 'Toyota', model: 'Prius', year: 2015 } } as StoredListing;
const decide = (decision: DealDecision, sellerChatId = 7) => decideDealService({ dealId: deal._id.toString(), decision, sellerChatId });

describe('decideDealService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(dealRepository.findById).mockResolvedValue(deal);
    vi.mocked(userRepository.findById).mockResolvedValue({ telegramChatId: 7 } as StoredUser);
    vi.mocked(listingRepository.findById).mockResolvedValue(listing);
    vi.mocked(dealRepository.transition).mockImplementation(async (_id, _from, to) => ({ ...deal, status: to }));
  });

  it.each([
    { decision: 'decline', from: ['sent'], to: 'declined' },
    { decision: 'progress', from: ['sent'], to: 'in-progress' },
  ] as const)('$decision moves a sent deal to $to and tells the buyer', async ({ decision, from, to }) => {
    expect(await decide(decision)).toEqual({ data: { status: to, changed: true }, status: 200 });

    expect(dealRepository.transition).toHaveBeenCalledWith(deal._id, from, to);
    expect(notifyBuyerService).toHaveBeenCalledWith({ deal: { ...deal, status: to }, notice: to, carTitle: 'Toyota Prius 2015' });
  });

  it('Sold marks the car sold and closes its other deals', async () => {
    expect((await decide('sold')).data).toEqual({ status: 'sold', changed: true });

    expect(dealRepository.transition).toHaveBeenCalledWith(deal._id, ['in-progress'], 'sold');
    expect(conversationRepository.setDealStatus).toHaveBeenCalledWith(deal.conversationId, 'sold');
    expect(changeListingStatusService).toHaveBeenCalledWith({ listing, status: 'sold', exceptDealId: deal._id });
    expect(notifyBuyerService).not.toHaveBeenCalled();
  });

  it("Didn't work out is recorded on the buyer's page only; the car stays for sale", async () => {
    await decide('fell-through');

    expect(conversationRepository.setDealStatus).toHaveBeenCalledWith(deal.conversationId, 'fell-through');
    expect(changeListingStatusService).not.toHaveBeenCalled();
  });

  it('changes nothing when the deal already moved on (a second tap, or it expired)', async () => {
    vi.mocked(dealRepository.transition).mockResolvedValue(null);
    vi.mocked(dealRepository.findById).mockResolvedValue({ ...deal, status: 'expired' });

    expect((await decide('progress')).data).toEqual({ status: 'expired', changed: false });
    expect(notifyBuyerService).not.toHaveBeenCalled();
  });

  it("refuses a tap from any chat but the seller's", async () => {
    expect(await decide('decline', 999)).toEqual({ data: { error: 'FORBIDDEN' }, status: 403 });
    expect(dealRepository.transition).not.toHaveBeenCalled();
  });

  it('is a 404 for an unknown or malformed deal id', async () => {
    vi.mocked(dealRepository.findById).mockResolvedValue(null);
    expect((await decide('decline')).status).toBe(404);
    expect((await decideDealService({ dealId: 'demo', decision: 'decline', sellerChatId: 7 })).status).toBe(404);
  });
});
