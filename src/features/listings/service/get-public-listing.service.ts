import 'server-only';

import { listingRepository } from '@/features/listings/repository/listing';
import { type PublicListing, type PublicListingServiceParams } from '@/features/listings/types/listing';
import { toPublicListing } from '@/features/listings/utils/to-public-listing';
import { type ServiceResult } from '@/shared/types/common';

/** The car behind a buyer link, sold and paused ones included (the page says so). Never the floor or the style. */
export async function getPublicListingService({ slug }: PublicListingServiceParams): Promise<ServiceResult<{ listing: PublicListing }>> {
  const stored = await listingRepository.findBySlug(slug);
  return stored ? { data: { listing: toPublicListing(stored) }, status: 200 } : { data: { error: 'NOT_FOUND' }, status: 404 };
}
