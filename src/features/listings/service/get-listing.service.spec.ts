import { ObjectId } from 'mongodb';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/listings/repository/listing', () => ({ listingRepository: { findForSeller: vi.fn() } }));

import { listingRepository } from '@/features/listings/repository/listing';
import { type StoredListing } from '@/features/listings/types/listing';

import { getListingService } from './get-listing.service';

const sellerId = new ObjectId();
const listingId = new ObjectId();
const NOT_FOUND = { data: { error: 'NOT_FOUND' }, status: 404 };

describe('getListingService', () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns the seller's own car, looked up by id and seller", async () => {
    const stored = { _id: listingId, sellerId, slug: 's1', confirmedAt: new Date(0), createdAt: new Date(0), updatedAt: new Date(0) } as unknown as StoredListing;
    vi.mocked(listingRepository.findForSeller).mockResolvedValue(stored);

    const { data, status } = await getListingService({ sellerId: sellerId.toString(), listingId: listingId.toString() });

    expect(status).toBe(200);
    expect(data).toMatchObject({ listing: { id: listingId.toString(), slug: 's1' } });
    expect(listingRepository.findForSeller).toHaveBeenCalledWith(listingId, sellerId);
  });

  it('returns 404 for a car that is missing or belongs to someone else', async () => {
    vi.mocked(listingRepository.findForSeller).mockResolvedValue(null);

    await expect(getListingService({ sellerId: sellerId.toString(), listingId: listingId.toString() })).resolves.toEqual(NOT_FOUND);
  });

  it('returns 404 for a malformed id without querying', async () => {
    await expect(getListingService({ sellerId: sellerId.toString(), listingId: 'not-an-id' })).resolves.toEqual(NOT_FOUND);
    expect(listingRepository.findForSeller).not.toHaveBeenCalled();
  });
});
