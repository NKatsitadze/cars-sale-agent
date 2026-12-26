import { ObjectId } from 'mongodb';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/listings/repository/listing-floor', () => ({ listingFloorRepository: { find: vi.fn() } }));

import { listingFloorRepository } from '@/features/listings/repository/listing-floor';
import { type ListingFloorDocument, type StoredListing } from '@/features/listings/types/listing';
import { type StoredNegotiation } from '@/features/negotiation/types/negotiation-record';

import { getBuyerTermsService } from './get-buyer-terms.service';

const listing = (askingPrice: number, termsId: string | null = 't1', currency = 'USD') =>
  ({ _id: new ObjectId(), askingPrice, currency, termsId }) as StoredListing;
const negotiation = (termsId?: string | null) => ({ _id: new ObjectId(), termsId }) as StoredNegotiation;
const versions = (askingPrice: number, floorPrice: number, currency = 'USD') => ({
  terms: [
    { id: 'original', askingPrice: 10_000, floorPrice: 9_000, currency: 'USD' },
    { id: 't1', askingPrice, floorPrice, currency },
  ],
}) as ListingFloorDocument;
const terms = async (car: StoredListing, termsId?: string | null) => (await getBuyerTermsService({ listing: car, negotiation: negotiation(termsId) })).data;

describe('getBuyerTermsService', () => {
  beforeEach(() => vi.clearAllMocks());

  it('gives a never-edited car its published price and minimum', async () => {
    vi.mocked(listingFloorRepository.find).mockResolvedValue({ floorPrice: 9_000 } as ListingFloorDocument);

    expect(await terms(listing(10_000, null))).toEqual({ askingPrice: 10_000, floorPrice: 9_000, currency: 'USD', earlier: false });
  });

  it('keeps the old price and minimum for a buyer who started before a rise, and the new ones for a new buyer', async () => {
    vi.mocked(listingFloorRepository.find).mockResolvedValue(versions(11_000, 10_500));

    expect(await terms(listing(11_000), null)).toEqual({ askingPrice: 10_000, floorPrice: 9_000, currency: 'USD', earlier: true });
    expect(await terms(listing(11_000), 't1')).toEqual({ askingPrice: 11_000, floorPrice: 10_500, currency: 'USD', earlier: false });
  });

  it('never asks more than the public price after it drops', async () => {
    vi.mocked(listingFloorRepository.find).mockResolvedValue(versions(9_700, 9_200));

    expect(await terms(listing(9_700))).toMatchObject({ askingPrice: 9_700, floorPrice: 9_000, earlier: true });
  });

  it('marks a buyer as earlier when only the minimum changed', async () => {
    vi.mocked(listingFloorRepository.find).mockResolvedValue(versions(10_000, 9_500));

    expect(await terms(listing(10_000))).toMatchObject({ floorPrice: 9_000, earlier: true });
  });

  it("doesn't mix currencies or go under the buyer's own minimum when comparing with the public price", async () => {
    vi.mocked(listingFloorRepository.find).mockResolvedValue(versions(5_000, 4_000));
    expect(await terms(listing(5_000))).toMatchObject({ askingPrice: 10_000, floorPrice: 9_000 });

    vi.mocked(listingFloorRepository.find).mockResolvedValue(versions(9_500, 9_100, 'EUR'));
    expect(await terms(listing(9_500, 't1', 'EUR'))).toMatchObject({ askingPrice: 10_000, currency: 'USD', earlier: true });
  });

  it('fails loudly, without any price in the message, when the terms are missing', async () => {
    vi.mocked(listingFloorRepository.find).mockResolvedValue(null);
    await expect(terms(listing(10_000, null))).rejects.toThrow('has no floor');

    vi.mocked(listingFloorRepository.find).mockResolvedValue(versions(11_000, 10_500));
    const error = await getBuyerTermsService({ listing: listing(11_000), negotiation: negotiation('gone') }).catch(String);
    expect(error).not.toMatch(/9.?000|10.?000|10.?500|11.?000/);
  });
});
