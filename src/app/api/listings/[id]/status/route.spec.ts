import { beforeEach, describe, expect, it, vi } from 'vitest';

const session = vi.hoisted(() => ({ sessionId: 'sid', user: { id: 'seller-1', name: 'Nika', role: 'user' }, createdAt: 1 }));
vi.mock('@/shared/middleware/with-auth', () => ({
  withAuth: vi.fn((handler: (...args: unknown[]) => unknown) => (request: Request, context: unknown) => handler(request, { session }, context)),
}));
vi.mock('@/features/listings/service/set-listing-status.service', () => ({ setListingStatusService: vi.fn() }));

import { setListingStatusService } from '@/features/listings/service/set-listing-status.service';

import { PATCH } from './route';

const ID = '6b2a0000000000000000b001';
const patch = (body: unknown, id = ID) =>
  PATCH(new Request(`http://localhost/api/listings/${id}/status`, { method: 'PATCH', body: JSON.stringify(body) }), { params: Promise.resolve({ id }) });

describe('PATCH /api/listings/[id]/status', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    vi.mocked(setListingStatusService).mockResolvedValue({ data: { status: 'paused' }, status: 200 });
  });

  it("changes the signed-in seller's car", async () => {
    expect((await patch({ status: 'paused' })).status).toBe(200);
    expect(setListingStatusService).toHaveBeenCalledWith({ sellerId: 'seller-1', listingId: ID, status: 'paused' });
  });

  it('refuses an unknown status or a malformed id', async () => {
    expect((await patch({ status: 'deleted' })).status).toBe(400);
    expect((await patch({ status: 'paused' }, 'nope')).status).toBe(400);
    expect(setListingStatusService).not.toHaveBeenCalled();
  });
});
