import 'server-only';

import { ObjectId } from 'mongodb';

import { unansweredQuestionRepository } from '@/features/chat/repository/unanswered-question';
import { dealRepository } from '@/features/deals/repository/deal';
import { type ListingActivityResponse, type ListingActivityServiceParams } from '@/features/listings/types/listing';
import { type ServiceResult } from '@/shared/types/common';

/** For the seller's list of cars: how many deals and unanswered questions are waiting on each one. */
export async function listListingActivityService({ listingIds }: ListingActivityServiceParams): Promise<ServiceResult<ListingActivityResponse>> {
  if (listingIds.length === 0) return { data: { activity: {} }, status: 200 };

  const ids = listingIds.map((id) => new ObjectId(id));
  const [openDeals, unanswered] = await Promise.all([dealRepository.countOpenByListing(ids), unansweredQuestionRepository.countByListing(ids)]);
  const activity = Object.fromEntries(listingIds.map((id) => [id, { openDeals: openDeals[id] ?? 0, unanswered: unanswered[id] ?? 0 }]));
  return { data: { activity }, status: 200 };
}
