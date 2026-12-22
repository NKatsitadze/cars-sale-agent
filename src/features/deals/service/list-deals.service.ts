import 'server-only';

import { ObjectId } from 'mongodb';

import { dealRepository } from '@/features/deals/repository/deal';
import { type Deal, type ListDealsServiceParams } from '@/features/deals/types/deal';
import { toDeal } from '@/features/deals/utils/to-deal';
import { listingRepository } from '@/features/listings/repository/listing';
import { type ServiceResult } from '@/shared/types/common';

/** The deals on one of the seller's cars, newest first (dashboard). Another seller's car is a 404. */
export async function listDealsService({ sellerId, listingId }: ListDealsServiceParams): Promise<ServiceResult<{ deals: Deal[] }>> {
  const notFound = { data: { error: 'NOT_FOUND' }, status: 404 };
  if (!ObjectId.isValid(listingId)) return notFound;
  const listing = await listingRepository.findForSeller(new ObjectId(listingId), new ObjectId(sellerId));
  if (!listing) return notFound;
  return { data: { deals: (await dealRepository.listForListing(listing._id)).map(toDeal) }, status: 200 };
}
