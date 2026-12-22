import { ObjectId } from 'mongodb';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/listings/repository/listing', () => ({ listingRepository: { setStatus: vi.fn() } }));
vi.mock('@/features/deals/service/close-open-deals.service', () => ({ closeOpenDealsService: vi.fn() }));

import { closeOpenDealsService } from '@/features/deals/service/close-open-deals.service';
import { listingRepository } from '@/features/listings/repository/listing';
import { type StoredListing } from '@/features/listings/types/listing';

import { changeListingStatusService } from './change-listing-status.service';

const listing = { _id: new ObjectId(), car: { make: 'Toyota', model: 'Prius', year: 2015 } } as StoredListing;

describe('changeListingStatusService', () => {
  beforeEach(() => vi.clearAllMocks());

  it('Sold closes the open deals (except the one sold) and tells those buyers', async () => {
    const exceptDealId = new ObjectId();

    expect((await changeListingStatusService({ listing, status: 'sold', exceptDealId })).data).toEqual({ status: 'sold' });
    expect(listingRepository.setStatus).toHaveBeenCalledWith(listing._id, 'sold');
    expect(closeOpenDealsService).toHaveBeenCalledWith({ listingId: listing._id, exceptDealId, carTitle: 'Toyota Prius 2015' });
  });

  it.each(['paused', 'active'] as const)('%s leaves open deals for the seller to answer', async (status) => {
    await changeListingStatusService({ listing, status });

    expect(listingRepository.setStatus).toHaveBeenCalledWith(listing._id, status);
    expect(closeOpenDealsService).not.toHaveBeenCalled();
  });
});
