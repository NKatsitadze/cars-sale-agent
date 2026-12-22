import 'server-only';

import { ObjectId } from 'mongodb';

import { listingRepository } from '@/features/listings/repository/listing';
import { listingFloorRepository } from '@/features/listings/repository/listing-floor';
import { type CreateListingServiceParams, type ListingResponse } from '@/features/listings/types/listing';
import { createSlug } from '@/features/listings/utils/create-slug';
import { toListing } from '@/features/listings/utils/to-listing';
import { type ServiceResult } from '@/shared/types/common';

/**
 * Publishes a seller's car: the listing (with a fresh buyer-link slug) and, separately, its minimum price.
 * If the minimum can't be saved, the listing is removed again, so a car never goes live without its floor.
 */
export async function createListingService({ sellerId, input }: CreateListingServiceParams): Promise<ServiceResult<ListingResponse>> {
  const { floorPrice, ...listingInput } = input;
  const now = new Date();
  const owner = new ObjectId(sellerId);
  const document = { ...listingInput, sellerId: owner, slug: createSlug(), status: 'active' as const, confirmedAt: now,
    checkInSentAt: null, createdAt: now, updatedAt: now };

  const listingId = await listingRepository.create(document);
  try {
    await listingFloorRepository.create({ listingId, sellerId: owner, floorPrice, updatedAt: now });
  } catch (error) {
    await listingRepository.delete(listingId);
    throw error;
  }

  return { data: { listing: toListing({ ...document, _id: listingId }) }, status: 201 };
}
