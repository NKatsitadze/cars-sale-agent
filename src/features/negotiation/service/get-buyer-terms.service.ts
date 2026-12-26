import 'server-only';

import { listingFloorRepository } from '@/features/listings/repository/listing-floor';
import { resolveTerms } from '@/features/listings/utils/resolve-terms';
import { type BuyerTerms, type GetBuyerTermsServiceParams } from '@/features/negotiation/types/negotiation-record';
import { type ServiceResult } from '@/shared/types/common';

/**
 * The terms this buyer negotiates within: the ones they started with, whatever the seller changed since. The asking price
 * is never above the public one. Holds the minimum, so only the negotiation engine's callers and the last check before a
 * seller is messaged may use it. Missing terms are an error, never another version's minimum.
 */
export async function getBuyerTermsService({ listing, negotiation }: GetBuyerTermsServiceParams): Promise<ServiceResult<BuyerTerms>> {
  const floor = await listingFloorRepository.find(listing._id);
  const own = resolveTerms(floor, listing, negotiation.termsId);
  const current = resolveTerms(floor, listing, listing.termsId);
  if (!own || !current) throw new Error(`Listing ${listing._id.toString()} has no floor for these terms`);

  const earlier = own.askingPrice !== current.askingPrice || own.floorPrice !== current.floorPrice || own.currency !== current.currency;
  const publicPriceFits = own.currency === listing.currency && listing.askingPrice >= own.floorPrice;
  const askingPrice = publicPriceFits ? Math.min(own.askingPrice, listing.askingPrice) : own.askingPrice;
  return { data: { ...own, askingPrice, earlier }, status: 200 };
}
