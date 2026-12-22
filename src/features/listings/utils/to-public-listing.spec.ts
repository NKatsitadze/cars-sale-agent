import { ObjectId } from 'mongodb';
import { describe, expect, it } from 'vitest';

import { type StoredListing } from '@/features/listings/types/listing';

import { toPublicListing } from './to-public-listing';

describe('toPublicListing', () => {
  it('drops the seller id and the negotiation style', () => {
    const stored = {
      _id: new ObjectId(), sellerId: new ObjectId(), slug: 's1', style: 'eager', askingPrice: 10_000,
      confirmedAt: new Date(), createdAt: new Date(), updatedAt: new Date(),
    } as unknown as StoredListing;

    const listing = toPublicListing(stored);

    expect(listing).not.toHaveProperty('style');
    expect(listing).not.toHaveProperty('sellerId');
    expect(listing).toMatchObject({ slug: 's1', askingPrice: 10_000 });
  });
});
