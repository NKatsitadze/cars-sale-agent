import { ObjectId } from 'mongodb';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { calls, track } = vi.hoisted(() => {
  const recorded: string[] = [];
  return { calls: recorded, track: (name: string) => vi.fn(async () => void recorded.push(name)) };
});
vi.mock('@/features/listings/repository/listing', () => ({ listingRepository: { findForSeller: vi.fn(), delete: track('listing') } }));
vi.mock('@/features/listings/repository/listing-floor', () => ({ listingFloorRepository: { delete: track('floor') } }));
vi.mock('@/features/chat/repository/conversation', () => ({ conversationRepository: { deleteForListing: track('chats') } }));
vi.mock('@/features/chat/repository/unanswered-question', () => ({ unansweredQuestionRepository: { deleteForListing: track('questions') } }));
vi.mock('@/features/negotiation/repository/negotiation', () => ({ negotiationRepository: { deleteForListing: track('negotiations') } }));
vi.mock('@/features/deals/repository/deal', () => ({ dealRepository: { deleteForListing: track('deals') } }));
vi.mock('@/features/deals/service/close-open-deals.service', () => ({ closeOpenDealsService: vi.fn(async () => void calls.push('close-deals')) }));

import { closeOpenDealsService } from '@/features/deals/service/close-open-deals.service';
import { listingRepository } from '@/features/listings/repository/listing';
import { type StoredListing } from '@/features/listings/types/listing';

import { deleteListingService } from './delete-listing.service';

const sellerId = new ObjectId().toString();
const listing = { _id: new ObjectId(), car: { make: 'Toyota', model: 'Prius', year: 2015 } } as StoredListing;

describe('deleteListingService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    calls.length = 0;
    vi.mocked(listingRepository.findForSeller).mockResolvedValue(listing);
  });

  it('tells buyers with open deals first, deletes everything about the car, and the car itself last', async () => {
    expect(await deleteListingService({ sellerId, listingId: listing._id.toString() })).toEqual({ data: { deleted: true }, status: 200 });

    expect(closeOpenDealsService).toHaveBeenCalledWith({ listingId: listing._id, carTitle: 'Toyota Prius 2015' });
    expect(calls[0]).toBe('close-deals');
    expect(calls.at(-1)).toBe('listing');
    expect(new Set(calls)).toEqual(new Set(['close-deals', 'floor', 'chats', 'negotiations', 'deals', 'questions', 'listing']));
  });

  it("deletes nothing for another seller's car or a malformed id", async () => {
    vi.mocked(listingRepository.findForSeller).mockResolvedValue(null);

    expect((await deleteListingService({ sellerId, listingId: listing._id.toString() })).status).toBe(404);
    expect((await deleteListingService({ sellerId, listingId: 'nope' })).status).toBe(404);
    expect(calls).toEqual([]);
  });
});
