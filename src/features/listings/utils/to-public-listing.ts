import { type PublicListing, type StoredListing } from '@/features/listings/types/listing';
import { toListing } from '@/features/listings/utils/to-listing';

/** The buyer-facing listing. The style would hint at how far the price can move, so buyers never get it. */
export function toPublicListing(stored: StoredListing): PublicListing {
  const { style: _style, ...listing } = toListing(stored);
  return listing;
}
