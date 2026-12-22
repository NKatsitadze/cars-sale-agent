import { ObjectId } from 'mongodb';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/listings/repository/listing', () => ({ listingRepository: { findForSeller: vi.fn() } }));
vi.mock('@/features/listings/service/change-listing-status.service', () => ({
  changeListingStatusService: vi.fn(async ({ status }: { status: string }) => ({ data: { status }, status: 200 })),
}));

import { listingRepository } from '@/features/listings/repository/listing';
import { changeListingStatusService } from '@/features/listings/service/change-listing-status.service';
import { type StoredListing } from '@/features/listings/types/listing';

import { setListingStatusService } from './set-listing-status.service';

const sellerId = new ObjectId().toString();
const listing = { _id: new ObjectId(), status: 'active' } as StoredListing;
const set = (status: 'active' | 'paused' | 'sold', listingId = listing._id.toString()) => setListingStatusService({ sellerId, listingId, status });

describe('setListingStatusService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(listingRepository.findForSeller).mockResolvedValue(listing);
  });

  it("changes the seller's own car", async () => {
    expect(await set('paused')).toEqual({ data: { status: 'paused' }, status: 200 });
    expect(listingRepository.findForSeller).toHaveBeenCalledWith(listing._id, new ObjectId(sellerId));
    expect(changeListingStatusService).toHaveBeenCalledWith({ listing, status: 'paused' });
  });

  it('keeps a sold car sold', async () => {
    vi.mocked(listingRepository.findForSeller).mockResolvedValue({ ...listing, status: 'sold' });

    expect(await set('active')).toEqual({ data: { error: 'ALREADY_SOLD' }, status: 409 });
    expect(changeListingStatusService).not.toHaveBeenCalled();
  });

  it("is a 404 for another seller's car or a malformed id", async () => {
    expect((await set('paused', 'nope')).status).toBe(404);
    vi.mocked(listingRepository.findForSeller).mockResolvedValue(null);
    expect((await set('paused')).status).toBe(404);
  });
});
