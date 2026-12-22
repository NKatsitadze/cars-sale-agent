import 'server-only';

import { ObjectId } from 'mongodb';

import { unansweredQuestionRepository } from '@/features/chat/repository/unanswered-question';
import { listingRepository } from '@/features/listings/repository/listing';
import { type SellerListingServiceParams } from '@/features/listings/types/listing';
import { type ServiceResult } from '@/shared/types/common';

/** Questions buyers asked that the listing didn't answer (newest first, no repeats), for the seller's dashboard. */
export async function listUnansweredService({ sellerId, listingId }: SellerListingServiceParams): Promise<ServiceResult<{ questions: string[] }>> {
  const notFound = { data: { error: 'NOT_FOUND' }, status: 404 };
  if (!ObjectId.isValid(listingId)) return notFound;
  const listing = await listingRepository.findForSeller(new ObjectId(listingId), new ObjectId(sellerId));
  if (!listing) return notFound;
  return { data: { questions: await unansweredQuestionRepository.listForListing(listing._id) }, status: 200 };
}
