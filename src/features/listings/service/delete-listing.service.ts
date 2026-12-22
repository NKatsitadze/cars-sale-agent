import 'server-only';

import { ObjectId } from 'mongodb';

import { conversationRepository } from '@/features/chat/repository/conversation';
import { unansweredQuestionRepository } from '@/features/chat/repository/unanswered-question';
import { dealRepository } from '@/features/deals/repository/deal';
import { closeOpenDealsService } from '@/features/deals/service/close-open-deals.service';
import { listingRepository } from '@/features/listings/repository/listing';
import { listingFloorRepository } from '@/features/listings/repository/listing-floor';
import { type SellerListingServiceParams } from '@/features/listings/types/listing';
import { carTitle } from '@/features/listings/utils/car-title';
import { negotiationRepository } from '@/features/negotiation/repository/negotiation';
import { type ServiceResult } from '@/shared/types/common';

/**
 * Deletes one of the seller's cars and everything about it: the minimum price, buyers' chats and phone numbers,
 * negotiations, deals and questions. Buyers with an open deal are told first that the car is no longer for sale.
 * The listing goes last, so a failure part-way leaves it in place to delete again.
 */
export async function deleteListingService({ sellerId, listingId }: SellerListingServiceParams): Promise<ServiceResult<{ deleted: true }>> {
  const notFound = { data: { error: 'NOT_FOUND' }, status: 404 };
  if (!ObjectId.isValid(listingId)) return notFound;
  const listing = await listingRepository.findForSeller(new ObjectId(listingId), new ObjectId(sellerId));
  if (!listing) return notFound;

  await closeOpenDealsService({ listingId: listing._id, carTitle: carTitle(listing.car) });
  await Promise.all([
    listingFloorRepository.delete(listing._id),
    conversationRepository.deleteForListing(listing._id),
    negotiationRepository.deleteForListing(listing._id),
    dealRepository.deleteForListing(listing._id),
    unansweredQuestionRepository.deleteForListing(listing._id),
  ]);
  await listingRepository.delete(listing._id);
  return { data: { deleted: true }, status: 200 };
}
