import { ObjectId } from 'mongodb';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/negotiation/repository/negotiation', () => ({ negotiationRepository: { find: vi.fn(), restart: vi.fn() } }));
vi.mock('@/features/listings/repository/listing-floor', () => ({ listingFloorRepository: { find: vi.fn() } }));

import { type StoredConversation } from '@/features/chat/types/chat';
import { buildFactSheet } from '@/features/chat/utils/build-fact-sheet';
import { listingFloorRepository } from '@/features/listings/repository/listing-floor';
import { type ListingFloorDocument, type StoredListing } from '@/features/listings/types/listing';
import { toPublicListing } from '@/features/listings/utils/to-public-listing';
import { negotiationRepository } from '@/features/negotiation/repository/negotiation';
import { type StoredNegotiation } from '@/features/negotiation/types/negotiation-record';

import { refreshFactsService } from './refresh-facts.service';

const before = {
  _id: new ObjectId(), sellerId: new ObjectId(), slug: 's1', status: 'active', style: 'normal', askingPrice: 10_000, currency: 'USD', dealType: 'inspection',
  car: { make: 'Toyota', model: 'Prius', year: 2015, mileageKm: 180_000, fuel: 'hybrid', gearbox: 'automatic', engine: '', bodyType: '', color: '' },
  highlights: [], flaws: [], facts: [], trades: { allowed: false, rules: '' }, viewing: [{ days: 'weekends', from: '11:00', to: '18:00' }],
  meetingArea: 'Vake', originalListingUrl: '', confirmedAt: new Date(0), checkInSentAt: null, createdAt: new Date(0), updatedAt: new Date(0),
} as StoredListing;
const edited = (changes: Partial<StoredListing>): StoredListing => ({ ...before, termsId: 't1', revision: 1, confirmedAt: new Date(), ...changes });
const chat = (verified: boolean) =>
  ({ _id: new ObjectId(), factSheet: buildFactSheet(toPublicListing(before)), buyer: verified ? { phone: '+995555000000' } : null }) as StoredConversation;
const negotiation = (currentPrice: number, extra: Partial<StoredNegotiation> = {}) => ({
  _id: new ObjectId(), dealId: null, outcome: null, state: { currentPrice, lastBuyerOffer: 9_100, offersMade: 1, status: 'open' }, ...extra,
}) as StoredNegotiation;
const refresh = async (listing: StoredListing, verified = true) => {
  const { data } = await refreshFactsService({ listing, conversation: chat(verified) });
  if ('error' in data) throw new Error(data.error);
  return data.update;
};
const newTerms = (askingPrice: number, floorPrice: number, currency = 'USD') => vi.mocked(listingFloorRepository.find).mockResolvedValue({
  terms: [{ id: 'original', askingPrice: 10_000, floorPrice: 9_000, currency: 'USD' }, { id: 't1', askingPrice, floorPrice, currency }],
} as ListingFloorDocument);

describe('refreshFactsService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(negotiationRepository.find).mockResolvedValue(null);
    vi.mocked(listingFloorRepository.find).mockResolvedValue({ floorPrice: 9_000 } as ListingFloorDocument);
  });

  it('changes nothing for a car that was not edited, with or without a negotiation', async () => {
    expect(await refresh(before, false)).toBeNull();
    vi.mocked(negotiationRepository.find).mockResolvedValue(negotiation(9_800));
    expect(await refresh(before)).toBeNull();
    expect(negotiationRepository.restart).not.toHaveBeenCalled();
  });

  it('gives a buyer without an offer the new price and details', async () => {
    const update = await refresh(edited({ askingPrice: 11_000, flaws: [{ description: 'Cracked lamp', location: 'front' }] }), false);

    expect(update?.factSheet).toContain('Asking price: 11,000 USD');
    expect(update?.note).toContain('Changed: the asking price, the known flaws.');
  });

  it('keeps the old price for a buyer who negotiates, but not the old flaws', async () => {
    newTerms(11_000, 10_500);
    vi.mocked(negotiationRepository.find).mockResolvedValue(negotiation(9_800));
    const update = await refresh(edited({ askingPrice: 11_000, flaws: [{ description: 'Cracked lamp', location: 'front' }] }));

    expect(update?.factSheet).toContain('Asking price: 10,000 USD');
    expect(update?.note).toContain('Changed: the known flaws.');
    expect(negotiationRepository.restart).not.toHaveBeenCalled();
  });

  it('tells the agent nothing when only the minimum changed', async () => {
    newTerms(10_000, 9_500);
    vi.mocked(negotiationRepository.find).mockResolvedValue(negotiation(9_800));

    expect(await refresh(edited({}))).toBeNull();
    expect(await refresh(edited({}), false)).toBeNull();
  });

  it.each([
    { name: 'the public price drops below what they are asked', car: edited({ askingPrice: 9_500 }), sheet: '9,500 USD', asking: 9_500, floor: 8_800, currency: 'USD' },
    { name: 'the currency changes', car: edited({ askingPrice: 27_000, currency: 'GEL' }), sheet: '27,000 GEL', asking: 27_000, floor: 25_000, currency: 'GEL' },
  ])('starts the buyer again when $name', async ({ car, sheet, asking, floor, currency }) => {
    newTerms(asking, floor, currency);
    const stored = negotiation(9_800);
    vi.mocked(negotiationRepository.find).mockResolvedValue(stored);
    const update = await refresh(car);

    expect(negotiationRepository.restart).toHaveBeenCalledWith(stored, car);
    expect(update?.factSheet).toContain(`Asking price: ${sheet}`);
    expect(update?.note).toContain('Earlier prices in this chat may no longer hold');
  });

  it('changes nothing about the price once the deal was sent', async () => {
    newTerms(27_000, 25_000, 'GEL');
    vi.mocked(negotiationRepository.find).mockResolvedValue(negotiation(9_800, { dealId: new ObjectId() }));

    expect(await refresh(edited({ askingPrice: 27_000, currency: 'GEL' }))).toBeNull();
    expect(negotiationRepository.restart).not.toHaveBeenCalled();
  });

  it('never puts a minimum in the facts or the note', async () => {
    newTerms(9_500, 8_765);
    vi.mocked(negotiationRepository.find).mockResolvedValue(negotiation(9_800));

    expect(JSON.stringify(await refresh(edited({ askingPrice: 9_500 })))).not.toMatch(/8,?765|9,?000/);
  });
});
