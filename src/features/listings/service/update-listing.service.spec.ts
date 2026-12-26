import { ObjectId } from 'mongodb';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/listings/repository/listing', () => ({ listingRepository: { findForSeller: vi.fn(), update: vi.fn() } }));
vi.mock('@/features/listings/repository/listing-floor', () => ({ listingFloorRepository: { find: vi.fn(), addTerms: vi.fn(), removeTerms: vi.fn() } }));
vi.mock('@/features/chat/repository/unanswered-question', () => ({ unansweredQuestionRepository: { deleteAnswered: vi.fn() } }));
vi.mock('@/shared/lib/sentry', () => ({ sendServerErrorToSentry: vi.fn() }));

import { unansweredQuestionRepository } from '@/features/chat/repository/unanswered-question';
import { listingRepository } from '@/features/listings/repository/listing';
import { listingFloorRepository } from '@/features/listings/repository/listing-floor';
import { type ListingFloorDocument, type StoredListing } from '@/features/listings/types/listing';
import { type UpdateListingInputType } from '@/features/listings/validations/listing';
import { sendServerErrorToSentry } from '@/shared/lib/sentry';

import { updateListingService } from './update-listing.service';

const sellerId = new ObjectId();
const stored = { _id: new ObjectId(), sellerId, status: 'active', askingPrice: 10_000, currency: 'USD' } as StoredListing;
const unchanged = {
  askingPrice: 10_000, floorPrice: 9_000, currency: 'USD', meetingArea: 'Vake', facts: [{ topic: 'Tyres', detail: 'New' }], revision: 0,
} as unknown as UpdateListingInputType;
const save = (changes: Partial<UpdateListingInputType> = {}, listingId = stored._id.toString()) =>
  updateListingService({ sellerId: sellerId.toString(), listingId, input: { ...unchanged, ...changes } });
const savedFields = () => vi.mocked(listingRepository.update).mock.lastCall?.[3];

describe('updateListingService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(listingRepository.findForSeller).mockResolvedValue(stored);
    vi.mocked(listingRepository.update).mockResolvedValue(true);
    vi.mocked(listingFloorRepository.find).mockResolvedValue({ floorPrice: 9_000 } as ListingFloorDocument);
  });

  it('saves details without touching the price terms, the status, or putting the minimum on the listing', async () => {
    await expect(save({ meetingArea: 'Saburtalo' })).resolves.toEqual({ data: { updated: true }, status: 200 });

    expect(listingFloorRepository.addTerms).not.toHaveBeenCalled();
    expect(listingRepository.update).toHaveBeenCalledExactlyOnceWith(stored._id, sellerId, 0, {
      askingPrice: 10_000, currency: 'USD', meetingArea: 'Saburtalo', facts: [{ topic: 'Tyres', detail: 'New' }], termsId: null,
    });
    expect(unansweredQuestionRepository.deleteAnswered).not.toHaveBeenCalled();
  });

  it.each([{ askingPrice: 9_500 }, { floorPrice: 9_200 }, { currency: 'EUR' as const }])('adds a version of the terms before the listing points at it (%o)', async (change) => {
    await save(change);

    const [, original, next] = vi.mocked(listingFloorRepository.addTerms).mock.lastCall ?? [];
    expect(original).toEqual({ id: 'original', askingPrice: 10_000, floorPrice: 9_000, currency: 'USD' });
    expect(next).toEqual({ id: savedFields()?.termsId, askingPrice: 10_000, floorPrice: 9_000, currency: 'USD', ...change });
    expect(next?.id).toMatch(/^[a-f0-9-]{36}$/);
    const [added, updated] = [listingFloorRepository.addTerms, listingRepository.update].map((call) => vi.mocked(call).mock.invocationCallOrder[0] ?? 0);
    expect(added).toBeLessThan(updated ?? 0);
  });

  it('keeps the current version when a later edit changes only details', async () => {
    vi.mocked(listingRepository.findForSeller).mockResolvedValue({ ...stored, termsId: 't1', revision: 4 });
    vi.mocked(listingFloorRepository.find).mockResolvedValue({ terms: [{ id: 't1', askingPrice: 10_000, floorPrice: 9_000, currency: 'USD' }] } as ListingFloorDocument);
    await save({ meetingArea: 'Gldani', revision: 4 });

    expect(savedFields()?.termsId).toBe('t1');
    expect(listingFloorRepository.addTerms).not.toHaveBeenCalled();
  });

  it('takes answered questions off the list, and keeps them out of the listing', async () => {
    await save({ facts: [{ topic: 'Spare keys', detail: 'Two', question: 'Are there spare keys?' }, { topic: 'Tyres', detail: 'New' }] });

    expect(unansweredQuestionRepository.deleteAnswered).toHaveBeenCalledWith(stored._id, ['Are there spare keys?']);
    expect(savedFields()?.facts).toEqual([{ topic: 'Spare keys', detail: 'Two' }, { topic: 'Tyres', detail: 'New' }]);
  });

  it('still succeeds when only that clean-up fails', async () => {
    vi.mocked(unansweredQuestionRepository.deleteAnswered).mockRejectedValueOnce(new Error('mongo down'));

    expect((await save({ facts: [{ topic: 'a', detail: 'b', question: 'q' }] })).status).toBe(200);
    expect(sendServerErrorToSentry).toHaveBeenCalled();
  });

  it.each([
    { name: 'a missing or foreign car', before: null, result: { data: { error: 'NOT_FOUND' }, status: 404 } },
    { name: 'a sold car', before: { ...stored, status: 'sold' as const }, result: { data: { error: 'ALREADY_SOLD' }, status: 409 } },
    { name: 'an old copy', before: { ...stored, revision: 1 }, result: { data: { error: 'CHANGED_ELSEWHERE' }, status: 409 } },
  ])('refuses $name before writing anything', async ({ before, result }) => {
    vi.mocked(listingRepository.findForSeller).mockResolvedValue(before);

    expect(await save({ askingPrice: 9_500 })).toEqual(result);
    expect(listingFloorRepository.addTerms).not.toHaveBeenCalled();
    expect(listingRepository.update).not.toHaveBeenCalled();
  });

  it.each([
    { name: 'sold', after: { ...stored, status: 'sold' as const }, error: 'ALREADY_SOLD', status: 409 },
    { name: 'edited in another tab', after: { ...stored, revision: 1 }, error: 'CHANGED_ELSEWHERE', status: 409 },
    { name: 'deleted', after: null, error: 'NOT_FOUND', status: 404 },
  ])('undoes the new terms when the car was $name in between', async ({ after, error, status }) => {
    vi.mocked(listingRepository.update).mockResolvedValue(false);
    vi.mocked(listingRepository.findForSeller).mockResolvedValueOnce(stored).mockResolvedValueOnce(after);

    expect(await save({ askingPrice: 9_500 })).toEqual({ data: { error }, status });
    expect(listingFloorRepository.removeTerms).toHaveBeenCalledWith(stored._id, vi.mocked(listingFloorRepository.addTerms).mock.lastCall?.[2].id);
    expect(unansweredQuestionRepository.deleteAnswered).not.toHaveBeenCalled();
  });

  it('refuses a malformed id, and a car whose current terms are missing', async () => {
    expect((await save({}, 'nope')).status).toBe(404);
    vi.mocked(listingFloorRepository.find).mockResolvedValue(null);
    await expect(save()).rejects.toThrow('has no floor');
  });
});
