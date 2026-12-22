import { ObjectId } from 'mongodb';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/listings/repository/listing', () => ({ listingRepository: { create: vi.fn(), delete: vi.fn() } }));
vi.mock('@/features/listings/repository/listing-floor', () => ({ listingFloorRepository: { create: vi.fn() } }));
vi.mock('@/features/listings/utils/create-slug', () => ({ createSlug: () => 'abc23defgh' }));

import { listingRepository } from '@/features/listings/repository/listing';
import { listingFloorRepository } from '@/features/listings/repository/listing-floor';
import { type CreateListingInputType } from '@/features/listings/validations/listing';

import { createListingService } from './create-listing.service';

const sellerId = new ObjectId().toString();
const listingId = new ObjectId();
const input = {
  car: { make: 'Toyota', model: 'Prius', year: 2015, mileageKm: 180_000, fuel: 'hybrid', gearbox: 'automatic', engine: '', bodyType: '', color: '' },
  askingPrice: 10_000, floorPrice: 9_000, currency: 'USD', highlights: [], flaws: [], facts: [], style: 'normal', dealType: 'inspection',
  trades: { allowed: false, rules: '' }, viewing: [{ days: 'weekends', from: '11:00', to: '17:00' }], meetingArea: 'Vake', originalListingUrl: '',
} satisfies CreateListingInputType;

describe('createListingService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(listingRepository.create).mockResolvedValue(listingId);
  });

  it('stores the listing without the floor, and the floor separately', async () => {
    const { data, status } = await createListingService({ sellerId, input });

    expect(status).toBe(201);
    const stored = vi.mocked(listingRepository.create).mock.lastCall?.[0];
    expect(stored).not.toHaveProperty('floorPrice');
    expect(stored).toMatchObject({ slug: 'abc23defgh', status: 'active', askingPrice: 10_000, sellerId: new ObjectId(sellerId) });
    expect(listingFloorRepository.create).toHaveBeenCalledWith({ listingId, sellerId: new ObjectId(sellerId), floorPrice: 9_000, updatedAt: expect.any(Date) });
    expect(JSON.stringify(data)).not.toContain('9000');
    expect(data).toMatchObject({ listing: { id: listingId.toString(), slug: 'abc23defgh' } });
  });

  it('removes the listing again when the floor cannot be saved, so no car goes live without one', async () => {
    vi.mocked(listingFloorRepository.create).mockRejectedValue(new Error('mongo down'));

    await expect(createListingService({ sellerId, input })).rejects.toThrow('mongo down');
    expect(listingRepository.delete).toHaveBeenCalledWith(listingId);
  });

  it('lets a failed listing insert propagate without touching the floor', async () => {
    vi.mocked(listingRepository.create).mockRejectedValue(new Error('duplicate slug'));

    await expect(createListingService({ sellerId, input })).rejects.toThrow('duplicate slug');
    expect(listingFloorRepository.create).not.toHaveBeenCalled();
  });
});
