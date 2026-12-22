import { ObjectId } from 'mongodb';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/listings/repository/listing', () => ({ listingRepository: { findBySlug: vi.fn() } }));

import { listingRepository } from '@/features/listings/repository/listing';
import { type StoredListing } from '@/features/listings/types/listing';

import { getPublicListingService } from './get-public-listing.service';

describe('getPublicListingService', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns the buyer-facing listing for a slug', async () => {
    const stored = {
      _id: new ObjectId(), sellerId: new ObjectId(), slug: 'abc', style: 'firm', confirmedAt: new Date(), createdAt: new Date(), updatedAt: new Date(),
    } as unknown as StoredListing;
    vi.mocked(listingRepository.findBySlug).mockResolvedValue(stored);

    const { data, status } = await getPublicListingService({ slug: 'abc' });

    expect(status).toBe(200);
    expect(data).toMatchObject({ listing: { slug: 'abc' } });
    expect(data).not.toHaveProperty('listing.style');
  });

  it('is a 404 for an unknown slug', async () => {
    vi.mocked(listingRepository.findBySlug).mockResolvedValue(null);

    expect(await getPublicListingService({ slug: 'nope' })).toEqual({ data: { error: 'NOT_FOUND' }, status: 404 });
  });
});
