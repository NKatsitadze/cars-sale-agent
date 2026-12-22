import { ObjectId } from 'mongodb';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/listings/repository/listing', () => ({ listingRepository: { listForSeller: vi.fn() } }));

import { listingRepository } from '@/features/listings/repository/listing';
import { type StoredListing } from '@/features/listings/types/listing';

import { listListingsService } from './list-listings.service';

const sellerId = new ObjectId();
const stored = { _id: new ObjectId(), sellerId, slug: 's1', confirmedAt: new Date(0), createdAt: new Date(0), updatedAt: new Date(0) } as unknown as StoredListing;

describe('listListingsService', () => {
  beforeEach(() => vi.clearAllMocks());

  it("lists the seller's cars as client-safe listings", async () => {
    vi.mocked(listingRepository.listForSeller).mockResolvedValue([stored]);

    const { data, status } = await listListingsService({ sellerId: sellerId.toString() });

    expect(status).toBe(200);
    expect(listingRepository.listForSeller).toHaveBeenCalledWith(sellerId);
    expect(data).toEqual({ listings: [{ id: stored._id.toString(), slug: 's1', confirmedAt: '1970-01-01T00:00:00.000Z', createdAt: '1970-01-01T00:00:00.000Z' }] });
  });
});
