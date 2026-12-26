import { beforeEach, describe, expect, it, vi } from 'vitest';

const session = vi.hoisted(() => ({ sessionId: 'sid', user: { id: 'seller-1', name: 'Nika', role: 'user' }, createdAt: 1 }));
vi.mock('@/shared/middleware/with-auth', () => ({
  withAuth: vi.fn((handler: (...args: unknown[]) => unknown) => (request: Request, context: unknown) => handler(request, { session }, context)),
}));
vi.mock('@/features/listings/service/delete-listing.service', () => ({ deleteListingService: vi.fn() }));
vi.mock('@/features/listings/service/update-listing.service', () => ({ updateListingService: vi.fn() }));

import { deleteListingService } from '@/features/listings/service/delete-listing.service';
import { updateListingService } from '@/features/listings/service/update-listing.service';

import { DELETE, PATCH } from './route';

const ID = '6b2a0000000000000000b001';
const remove = (id = ID) => DELETE(new Request(`http://localhost/api/listings/${id}`, { method: 'DELETE' }), { params: Promise.resolve({ id }) });

describe('DELETE /api/listings/[id]', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    vi.mocked(deleteListingService).mockResolvedValue({ data: { deleted: true }, status: 200 });
  });

  it("deletes the signed-in seller's car", async () => {
    expect((await remove()).status).toBe(200);
    expect(deleteListingService).toHaveBeenCalledWith({ sellerId: 'seller-1', listingId: ID });
  });

  it('refuses a malformed id', async () => {
    expect((await remove('nope')).status).toBe(400);
    expect(deleteListingService).not.toHaveBeenCalled();
  });
});

describe('PATCH /api/listings/[id]', () => {
  const input = {
    car: { make: 'Toyota', model: 'Prius', year: 2015, mileageKm: 180_000, fuel: 'hybrid', gearbox: 'automatic', engine: '', bodyType: '', color: '' },
    askingPrice: 9_500, floorPrice: 9_000, currency: 'USD', highlights: [], flaws: [], facts: [], style: 'normal', dealType: 'inspection',
    trades: { allowed: false, rules: '' }, viewing: [{ days: 'weekends', from: '11:00', to: '17:00' }], meetingArea: 'Vake', originalListingUrl: '', revision: 2,
  };
  const edit = (body: unknown, id = ID) =>
    PATCH(new Request(`http://localhost/api/listings/${id}`, { method: 'PATCH', body: JSON.stringify(body) }), { params: Promise.resolve({ id }) });

  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    vi.mocked(updateListingService).mockResolvedValue({ data: { updated: true }, status: 200 });
  });

  it("saves the signed-in seller's edit, without fields that aren't the seller's to set", async () => {
    expect((await edit({ ...input, status: 'sold', sellerId: 'x', termsId: 'y' })).status).toBe(200);
    expect(updateListingService).toHaveBeenCalledWith({ sellerId: 'seller-1', listingId: ID, input });
  });

  it('passes on a refusal', async () => {
    vi.mocked(updateListingService).mockResolvedValue({ data: { error: 'CHANGED_ELSEWHERE' }, status: 409 });
    const response = await edit(input);

    expect([response.status, await response.json()]).toEqual([409, { error: 'CHANGED_ELSEWHERE' }]);
  });

  it('refuses a malformed id or an invalid edit', async () => {
    expect((await edit(input, 'nope')).status).toBe(400);
    expect((await edit({ ...input, floorPrice: 9_501 })).status).toBe(400);
    expect(updateListingService).not.toHaveBeenCalled();
  });
});
