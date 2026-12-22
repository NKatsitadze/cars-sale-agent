import 'server-only';

import { ObjectId } from 'mongodb';

import { listingRepository } from '@/features/listings/repository/listing';
import { type ListingsListResponse, type ListListingsServiceParams } from '@/features/listings/types/listing';
import { toListing } from '@/features/listings/utils/to-listing';
import { type ServiceResult } from '@/shared/types/common';

/** The signed-in seller's cars, newest first (for the dashboard). */
export async function listListingsService({ sellerId }: ListListingsServiceParams): Promise<ServiceResult<ListingsListResponse>> {
  const stored = await listingRepository.listForSeller(new ObjectId(sellerId));
  return { data: { listings: stored.map(toListing) }, status: 200 };
}
