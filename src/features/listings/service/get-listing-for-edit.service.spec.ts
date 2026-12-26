import { ObjectId } from 'mongodb';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/listings/repository/listing', () => ({ listingRepository: { findForSeller: vi.fn() } }));
vi.mock('@/features/listings/repository/listing-floor', () => ({ listingFloorRepository: { find: vi.fn() } }));
vi.mock('@/features/chat/repository/unanswered-question', () => ({ unansweredQuestionRepository: { listForListing: vi.fn(async () => ['Spare keys?']) } }));

import { listingRepository } from '@/features/listings/repository/listing';
import { listingFloorRepository } from '@/features/listings/repository/listing-floor';
import { type ListingFloorDocument, type StoredListing } from '@/features/listings/types/listing';

import { getListingForEditService } from './get-listing-for-edit.service';

const sellerId = new ObjectId();
const form = {
  car: { make: 'Toyota' }, askingPrice: 10_000, currency: 'USD', highlights: [], flaws: [], facts: [], style: 'eager', dealType: 'inspection',
  trades: { allowed: false, rules: '' }, viewing: [], meetingArea: 'Vake', originalListingUrl: '',
};
const stored = { _id: new ObjectId(), sellerId, slug: 's1', status: 'paused', confirmedAt: new Date(), ...form } as unknown as StoredListing;
const load = (listingId = stored._id.toString()) => getListingForEditService({ sellerId: sellerId.toString(), listingId });

describe('getListingForEditService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(listingRepository.findForSeller).mockResolvedValue(stored);
    vi.mocked(listingFloorRepository.find).mockResolvedValue({ floorPrice: 9_000 } as ListingFloorDocument);
  });

  it('gives the owner the whole form with the current minimum, the revision and the open questions, and nothing internal', async () => {
    await expect(load()).resolves.toEqual({ data: { values: { ...form, floorPrice: 9_000, revision: 0 }, questions: ['Spare keys?'] }, status: 200 });
    expect(listingRepository.findForSeller).toHaveBeenCalledWith(stored._id, sellerId);
  });

  it('shows the newest minimum of a car that was edited before', async () => {
    vi.mocked(listingRepository.findForSeller).mockResolvedValue({ ...stored, termsId: 't1', revision: 2 });
    const terms = [{ id: 'original', askingPrice: 11_000, floorPrice: 9_000, currency: 'USD' }, { id: 't1', askingPrice: 10_000, floorPrice: 9_400, currency: 'USD' }];
    vi.mocked(listingFloorRepository.find).mockResolvedValue({ terms } as ListingFloorDocument);

    expect((await load()).data).toMatchObject({ values: { floorPrice: 9_400, revision: 2 } });
  });

  it("never reads a minimum for someone else's car, a sold one or a malformed id", async () => {
    vi.mocked(listingRepository.findForSeller).mockResolvedValueOnce(null).mockResolvedValueOnce({ ...stored, status: 'sold' });

    expect(await load()).toEqual({ data: { error: 'NOT_FOUND' }, status: 404 });
    expect(await load()).toEqual({ data: { error: 'ALREADY_SOLD' }, status: 409 });
    expect(await load('nope')).toEqual({ data: { error: 'NOT_FOUND' }, status: 404 });
    expect(listingFloorRepository.find).not.toHaveBeenCalled();
  });

  it('fails loudly when the minimum is missing, instead of showing an empty one', async () => {
    vi.mocked(listingFloorRepository.find).mockResolvedValue(null);

    await expect(load()).rejects.toThrow('has no floor');
  });
});
