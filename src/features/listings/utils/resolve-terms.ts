import { ORIGINAL_TERMS_ID } from '@/features/listings/constants/listing-terms';
import { type ListingFloorDocument, type ListingTerms, type StoredListing } from '@/features/listings/types/listing';

type PublishedPrice = Pick<StoredListing, 'askingPrice' | 'currency'>;

/**
 * The price terms behind a version id (missing or null: the ones the car was published with). Null when they can't be
 * found: callers refuse then, and never fall back to another version's minimum.
 */
export function resolveTerms(floor: ListingFloorDocument | null, listing: PublishedPrice, termsId: string | null | undefined): ListingTerms | null {
  if (!floor) return null;
  if (floor.terms) {
    const version = floor.terms.find(({ id }) => id === (termsId ?? ORIGINAL_TERMS_ID));
    return version ? { askingPrice: version.askingPrice, floorPrice: version.floorPrice, currency: version.currency } : null;
  }
  if (termsId || floor.floorPrice === undefined) return null;
  return { askingPrice: listing.askingPrice, floorPrice: floor.floorPrice, currency: listing.currency };
}
