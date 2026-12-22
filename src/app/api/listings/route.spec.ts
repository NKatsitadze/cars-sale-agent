import { beforeEach, describe, expect, it, vi } from 'vitest';

const session = vi.hoisted(() => ({ sessionId: 'sid', user: { id: 'seller-1', name: 'Nika', role: 'user' }, createdAt: 1 }));
vi.mock('@/shared/middleware/with-auth', () => ({
  withAuth: vi.fn((handler: (...args: unknown[]) => unknown) => (request: Request, context: unknown) => handler(request, { session }, context)),
}));
vi.mock('@/shared/middleware/validate', () => ({ validateBody: vi.fn(async (request: Request) => ({ data: (await request.json()) as unknown })) }));
vi.mock('@/features/listings/service/create-listing.service', () => ({ createListingService: vi.fn() }));

import { NextResponse } from 'next/server';

import { createListingService } from '@/features/listings/service/create-listing.service';
import { validateBody } from '@/shared/middleware/validate';

import { POST } from './route';

const call = (body: unknown) => POST(new Request('http://localhost/api/listings', { method: 'POST', body: JSON.stringify(body) }), undefined);

describe('POST /api/listings', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  it("publishes the signed-in seller's car", async () => {
    vi.mocked(createListingService).mockResolvedValue({ data: { listing: { id: 'l1' } } as never, status: 201 });

    const response = await call({ askingPrice: 1 });

    expect(response.status).toBe(201);
    expect(createListingService).toHaveBeenCalledWith({ sellerId: 'seller-1', input: { askingPrice: 1 } });
  });

  it('returns the validation error without calling the service', async () => {
    vi.mocked(validateBody).mockResolvedValueOnce({ error: NextResponse.json({ error: 'VALIDATION_ERROR' }, { status: 400 }) });

    expect((await call({})).status).toBe(400);
    expect(createListingService).not.toHaveBeenCalled();
  });

  it('returns 500 when the service throws', async () => {
    vi.mocked(createListingService).mockRejectedValue(new Error('mongo down'));

    expect((await call({})).status).toBe(500);
  });
});
