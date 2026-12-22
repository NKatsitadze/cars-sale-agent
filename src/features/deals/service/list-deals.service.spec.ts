import { ObjectId } from 'mongodb';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/listings/repository/listing', () => ({ listingRepository: { findForSeller: vi.fn() } }));
vi.mock('@/features/deals/repository/deal', () => ({ dealRepository: { listForListing: vi.fn() } }));

import { dealRepository } from '@/features/deals/repository/deal';
import { type StoredDeal } from '@/features/deals/types/deal';
import { listingRepository } from '@/features/listings/repository/listing';
import { type StoredListing } from '@/features/listings/types/listing';

import { listDealsService } from './list-deals.service';

const sellerId = new ObjectId().toString();
const listing = { _id: new ObjectId() } as StoredListing;

describe('listDealsService', () => {
  beforeEach(() => vi.clearAllMocks());

  it("lists the seller's own car's deals", async () => {
    vi.mocked(listingRepository.findForSeller).mockResolvedValue(listing);
    vi.mocked(dealRepository.listForListing).mockResolvedValue([{ _id: new ObjectId(), status: 'sent', createdAt: new Date() } as StoredDeal]);

    const { data } = await listDealsService({ sellerId, listingId: listing._id.toString() });

    expect(data).toMatchObject({ deals: [{ status: 'sent' }] });
    expect(listingRepository.findForSeller).toHaveBeenCalledWith(listing._id, new ObjectId(sellerId));
  });

  it("is a 404 for another seller's car or a malformed id", async () => {
    vi.mocked(listingRepository.findForSeller).mockResolvedValue(null);

    expect((await listDealsService({ sellerId, listingId: listing._id.toString() })).status).toBe(404);
    expect((await listDealsService({ sellerId, listingId: 'nope' })).status).toBe(404);
  });
});
