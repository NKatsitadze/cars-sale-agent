import { beforeEach, describe, expect, it, vi } from 'vitest';

const session = vi.hoisted(() => ({ sessionId: 'sid', user: { id: 'seller-1', name: 'Nika', role: 'user' }, createdAt: 1 }));
vi.mock('@/shared/middleware/with-auth', () => ({
  withAuth: vi.fn((handler: (...args: unknown[]) => unknown) => (request: Request, context: unknown) => handler(request, { session }, context)),
}));
vi.mock('@/features/listings/service/delete-listing.service', () => ({ deleteListingService: vi.fn() }));

import { deleteListingService } from '@/features/listings/service/delete-listing.service';

import { DELETE } from './route';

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
