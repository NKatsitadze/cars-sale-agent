import 'server-only';

import { ObjectId } from 'mongodb';

import { listingRepository } from '@/features/listings/repository/listing';
import { type ListingResponse, type SellerListingServiceParams } from '@/features/listings/types/listing';
import { toListing } from '@/features/listings/utils/to-listing';
import { type ServiceResult } from '@/shared/types/common';

/** One of the signed-in seller's cars. Another seller's car or a malformed id is the same 404 as a missing one. */
export async function getListingService({ sellerId, listingId }: SellerListingServiceParams): Promise<ServiceResult<ListingResponse>> {
  const notFound = { data: { error: 'NOT_FOUND' }, status: 404 };
  if (!ObjectId.isValid(listingId)) return notFound;
  const stored = await listingRepository.findForSeller(new ObjectId(listingId), new ObjectId(sellerId));
  return stored ? { data: { listing: toListing(stored) }, status: 200 } : notFound;
}
