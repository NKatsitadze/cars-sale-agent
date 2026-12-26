import 'server-only';

import { ObjectId } from 'mongodb';

import { unansweredQuestionRepository } from '@/features/chat/repository/unanswered-question';
import { listingRepository } from '@/features/listings/repository/listing';
import { listingFloorRepository } from '@/features/listings/repository/listing-floor';
import { type ListingForEditResponse, type SellerListingServiceParams } from '@/features/listings/types/listing';
import { resolveTerms } from '@/features/listings/utils/resolve-terms';
import { type ServiceResult } from '@/shared/types/common';

/**
 * The seller's own car as the edit form needs it. The only place the minimum goes to a browser, and only to its owner:
 * another seller's car is the same 404 as a missing one. A sold car can't be edited.
 */
export async function getListingForEditService({ sellerId, listingId }: SellerListingServiceParams): Promise<ServiceResult<ListingForEditResponse>> {
  const notFound = { data: { error: 'NOT_FOUND' }, status: 404 };
  if (!ObjectId.isValid(listingId)) return notFound;
  const listing = await listingRepository.findForSeller(new ObjectId(listingId), new ObjectId(sellerId));
  if (!listing) return notFound;
  if (listing.status === 'sold') return { data: { error: 'ALREADY_SOLD' }, status: 409 };

  const [floor, questions] = await Promise.all([listingFloorRepository.find(listing._id), unansweredQuestionRepository.listForListing(listing._id)]);
  const terms = resolveTerms(floor, listing, listing.termsId);
  if (!terms) throw new Error(`Listing ${listingId} has no floor for its current terms`);

  const { car, askingPrice, currency, highlights, flaws, facts, style, dealType, trades, viewing, meetingArea, originalListingUrl } = listing;
  const values = {
    car, askingPrice, floorPrice: terms.floorPrice, currency, highlights, flaws, facts, style, dealType, trades, viewing, meetingArea, originalListingUrl,
    revision: listing.revision ?? 0,
  };
  return { data: { values, questions }, status: 200 };
}
