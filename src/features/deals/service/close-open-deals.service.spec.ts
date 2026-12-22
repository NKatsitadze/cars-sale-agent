import { ObjectId } from 'mongodb';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/deals/repository/deal', () => ({ OPEN_DEAL_STATUSES: ['sent', 'in-progress'], dealRepository: { findOpenForListing: vi.fn(), transition: vi.fn() } }));
vi.mock('@/features/deals/service/notify-buyer.service', () => ({ notifyBuyerService: vi.fn() }));

import { dealRepository } from '@/features/deals/repository/deal';
import { notifyBuyerService } from '@/features/deals/service/notify-buyer.service';
import { type StoredDeal } from '@/features/deals/types/deal';

import { closeOpenDealsService } from './close-open-deals.service';

const listingId = new ObjectId();
const [sold, other, raced] = [new ObjectId(), new ObjectId(), new ObjectId()].map((_id) => ({ _id, status: 'sent' }) as StoredDeal);

describe('closeOpenDealsService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(dealRepository.findOpenForListing).mockResolvedValue([sold, other, raced].filter(Boolean) as StoredDeal[]);
    vi.mocked(dealRepository.transition).mockImplementation(async (id) => (raced && id.equals(raced._id) ? null : ({ _id: id, status: 'closed' } as StoredDeal)));
  });

  it("closes every other open deal and tells those buyers, skipping the sold one and any that moved on meanwhile", async () => {
    expect((await closeOpenDealsService({ listingId, exceptDealId: sold?._id, carTitle: 'Prius' })).data).toEqual({ closed: 1 });

    expect(dealRepository.transition).toHaveBeenCalledTimes(2);
    expect(dealRepository.transition).toHaveBeenCalledWith(other?._id, ['sent', 'in-progress'], 'closed');
    expect(notifyBuyerService).toHaveBeenCalledTimes(1);
    expect(notifyBuyerService).toHaveBeenCalledWith({ deal: { _id: other?._id, status: 'closed' }, notice: 'closed', carTitle: 'Prius' });
  });
});
