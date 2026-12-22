import 'server-only';

import { ObjectId } from 'mongodb';

import { listingRepository } from '@/features/listings/repository/listing';
import { changeListingStatusService } from '@/features/listings/service/change-listing-status.service';
import { type ListingStatusResponse, type SetListingStatusServiceParams } from '@/features/listings/types/listing';
import { type ServiceResult } from '@/shared/types/common';

/** Pause, resume or mark sold from the dashboard: only the seller's own car (anything else is a 404). */
export async function setListingStatusService({
  sellerId,
  listingId,
  status,
}: SetListingStatusServiceParams): Promise<ServiceResult<ListingStatusResponse>> {
  const notFound = { data: { error: 'NOT_FOUND' }, status: 404 };
  if (!ObjectId.isValid(listingId)) return notFound;
  const listing = await listingRepository.findForSeller(new ObjectId(listingId), new ObjectId(sellerId));
  if (!listing) return notFound;
  if (listing.status === 'sold') return { data: { error: 'ALREADY_SOLD' }, status: 409 };
  return changeListingStatusService({ listing, status });
}
