import { ObjectId } from 'mongodb';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/listings/repository/listing', () => ({ listingRepository: { findForSeller: vi.fn() } }));
vi.mock('@/features/chat/repository/unanswered-question', () => ({ unansweredQuestionRepository: { listForListing: vi.fn() } }));

import { unansweredQuestionRepository } from '@/features/chat/repository/unanswered-question';
import { listingRepository } from '@/features/listings/repository/listing';
import { type StoredListing } from '@/features/listings/types/listing';

import { listUnansweredService } from './list-unanswered.service';

const sellerId = new ObjectId().toString();
const listing = { _id: new ObjectId() } as StoredListing;

describe('listUnansweredService', () => {
  beforeEach(() => vi.clearAllMocks());

  it("lists the questions on the seller's own car", async () => {
    vi.mocked(listingRepository.findForSeller).mockResolvedValue(listing);
    vi.mocked(unansweredQuestionRepository.listForListing).mockResolvedValue(['Timing belt changed?']);

    expect(await listUnansweredService({ sellerId, listingId: listing._id.toString() })).toEqual({ data: { questions: ['Timing belt changed?'] }, status: 200 });
  });

  it("is a 404 for another seller's car or a malformed id", async () => {
    vi.mocked(listingRepository.findForSeller).mockResolvedValue(null);
    expect((await listUnansweredService({ sellerId, listingId: listing._id.toString() })).status).toBe(404);
    expect((await listUnansweredService({ sellerId, listingId: 'x' })).status).toBe(404);
  });
});
