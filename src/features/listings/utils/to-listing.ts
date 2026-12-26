import { type Listing, type StoredListing } from '@/features/listings/types/listing';

/** Client-safe listing. The floor isn't part of a stored listing, so it can't leak through here. */
export function toListing(stored: StoredListing): Listing {
  const {
    _id, sellerId: _sellerId, updatedAt: _updatedAt, checkInSentAt: _checkIn, termsId: _termsId, revision: _revision, confirmedAt, createdAt, ...rest
  } = stored;
  return { ...rest, id: _id.toString(), confirmedAt: confirmedAt.toISOString(), createdAt: createdAt.toISOString() };
}
