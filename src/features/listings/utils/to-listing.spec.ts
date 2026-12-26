import { ObjectId } from 'mongodb';
import { describe, expect, it } from 'vitest';

import { type StoredListing } from '@/features/listings/types/listing';

import { toListing } from './to-listing';

describe('toListing', () => {
  it('stringifies the id, serializes dates and drops the seller id, updatedAt and the edit bookkeeping', () => {
    const id = new ObjectId();
    const stored = {
      _id: id, sellerId: new ObjectId(), slug: 's1', askingPrice: 10_000, termsId: 't1', revision: 3, confirmedAt: new Date('2026-12-20T10:00:00Z'),
      createdAt: new Date('2026-12-19T10:00:00Z'), updatedAt: new Date('2026-12-21T10:00:00Z'),
    } as unknown as StoredListing;

    expect(toListing(stored)).toEqual({
      id: id.toString(), slug: 's1', askingPrice: 10_000, confirmedAt: '2026-12-20T10:00:00.000Z', createdAt: '2026-12-19T10:00:00.000Z',
    });
  });
});
