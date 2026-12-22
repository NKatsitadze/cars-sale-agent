import { ObjectId } from 'mongodb';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/auth/repository/user', () => ({ userRepository: { findById: vi.fn() } }));
vi.mock('@/features/deals/repository/deal', () => ({ dealRepository: { findExpired: vi.fn(), transition: vi.fn() } }));
vi.mock('@/features/deals/service/notify-buyer.service', () => ({ notifyBuyerService: vi.fn() }));
vi.mock('@/features/listings/repository/listing', () => ({ listingRepository: { findById: vi.fn() } }));
vi.mock('@/shared/lib/telegram', () => ({ telegram: { sendMessage: vi.fn(), editMessageReplyMarkup: vi.fn() } }));
vi.mock('@/shared/lib/sentry', () => ({ sendServerErrorToSentry: vi.fn() }));

import { userRepository } from '@/features/auth/repository/user';
import { type StoredUser } from '@/features/auth/types/user';
import { dealRepository } from '@/features/deals/repository/deal';
import { notifyBuyerService } from '@/features/deals/service/notify-buyer.service';
import { type StoredDeal } from '@/features/deals/types/deal';
import { listingRepository } from '@/features/listings/repository/listing';
import { type StoredListing } from '@/features/listings/types/listing';
import { sendServerErrorToSentry } from '@/shared/lib/sentry';
import { telegram } from '@/shared/lib/telegram';

import { expireDealsService } from './expire-deals.service';

const now = new Date('2026-12-24T10:00:00Z');
const deal = {
  _id: new ObjectId(), listingId: new ObjectId(), sellerId: new ObjectId(), kind: 'offer', price: 9_000, currency: 'USD',
  buyer: { name: 'Levan' }, sellerMessageId: 31, status: 'sent',
} as StoredDeal;

describe('expireDealsService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(dealRepository.findExpired).mockResolvedValue([deal]);
    vi.mocked(dealRepository.transition).mockResolvedValue({ ...deal, status: 'expired' });
    vi.mocked(listingRepository.findById).mockResolvedValue({ car: { make: 'Toyota', model: 'Prius', year: 2015 } } as StoredListing);
    vi.mocked(userRepository.findById).mockResolvedValue({ telegramChatId: 7 } as StoredUser);
  });

  it('expires unanswered deals, tells the buyer, and clears the buttons in the seller\'s chat', async () => {
    expect((await expireDealsService({ now })).data).toEqual({ expired: 1 });

    expect(dealRepository.findExpired).toHaveBeenCalledWith(now, 50);
    expect(dealRepository.transition).toHaveBeenCalledWith(deal._id, ['sent'], 'expired');
    expect(notifyBuyerService).toHaveBeenCalledWith({ deal: { ...deal, status: 'expired' }, notice: 'expired', carTitle: 'Toyota Prius 2015' });
    expect(telegram.editMessageReplyMarkup).toHaveBeenCalledWith(7, 31);
    expect(telegram.sendMessage).toHaveBeenCalledWith(7, "⌛ Levan's 9,000 USD for your Toyota Prius 2015 expired after 48 hours without an answer.");
  });

  it('skips a deal the seller answered at the same moment', async () => {
    vi.mocked(dealRepository.transition).mockResolvedValue(null);

    expect((await expireDealsService({ now })).data).toEqual({ expired: 0 });
    expect(notifyBuyerService).not.toHaveBeenCalled();
  });

  it("still counts the expiry when the seller's chat can't be updated", async () => {
    vi.mocked(telegram.editMessageReplyMarkup).mockRejectedValue(new Error('message too old'));

    expect((await expireDealsService({ now })).data).toEqual({ expired: 1 });
    expect(sendServerErrorToSentry).toHaveBeenCalled();
  });
});
