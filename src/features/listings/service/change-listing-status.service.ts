import 'server-only';

import { closeOpenDealsService } from '@/features/deals/service/close-open-deals.service';
import { listingRepository } from '@/features/listings/repository/listing';
import { type ChangeListingStatusServiceParams, type ListingStatusResponse } from '@/features/listings/types/listing';
import { carTitle } from '@/features/listings/utils/car-title';
import { type ServiceResult } from '@/shared/types/common';

/**
 * Sets a car's status, from the dashboard, a Telegram button or the hourly check. Sold closes every other open deal and
 * tells those buyers; paused keeps open deals (the seller can still answer them) but the page stops taking messages.
 */
export async function changeListingStatusService({
  listing,
  status,
  exceptDealId,
}: ChangeListingStatusServiceParams): Promise<ServiceResult<ListingStatusResponse>> {
  await listingRepository.setStatus(listing._id, status);
  if (status === 'sold') await closeOpenDealsService({ listingId: listing._id, exceptDealId, carTitle: carTitle(listing.car) });
  return { data: { status }, status: 200 };
}
