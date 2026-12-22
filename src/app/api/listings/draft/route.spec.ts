import { beforeEach, describe, expect, it, vi } from 'vitest';

const session = vi.hoisted(() => ({ sessionId: 'sid', user: { id: 'seller-1', name: 'Nika', role: 'user' }, createdAt: 1 }));
vi.mock('@/shared/middleware/with-auth', () => ({
  withAuth: vi.fn((handler: (...args: unknown[]) => unknown) => (request: Request, context: unknown) => handler(request, { session }, context)),
}));
vi.mock('@/features/listings/service/draft-listing.service', () => ({ draftListingService: vi.fn() }));

import { draftListingService } from '@/features/listings/service/draft-listing.service';

import { POST } from './route';

const jpeg = () => new File([new Uint8Array([0xff, 0xd8, 0xff, 0xe0])], 'car.jpg', { type: 'image/jpeg' });
function call(fields: Array<[string, string | File]>) {
  const form = new FormData();
  for (const [key, value] of fields) form.append(key, value);
  return POST(new Request('http://localhost/api/listings/draft', { method: 'POST', body: form }), undefined);
}

describe('POST /api/listings/draft', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.mocked(draftListingService).mockResolvedValue({ data: { draft: {} as never }, status: 200 });
  });

  it("drafts the signed-in seller's text and photos", async () => {
    const response = await call([['text', 'Prius 2015'], ['photos', jpeg()], ['photos', jpeg()]]);

    expect(response.status).toBe(200);
    expect(draftListingService).toHaveBeenCalledWith({
      sellerId: 'seller-1',
      text: 'Prius 2015',
      photos: [{ mediaType: 'image/jpeg', data: '/9j/4A==' }, { mediaType: 'image/jpeg', data: '/9j/4A==' }],
    });
  });

  it('refuses a bad photo without calling the service', async () => {
    const response = await call([['photos', new File(['GIF89a'], 'x.gif', { type: 'image/gif' })]]);

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({ error: 'UNSUPPORTED_PHOTO' });
    expect(draftListingService).not.toHaveBeenCalled();
  });

  it('refuses a body that is not a form', async () => {
    const response = await POST(new Request('http://localhost/api/listings/draft', { method: 'POST', body: '{}', headers: { 'Content-Type': 'application/json' } }), undefined);

    expect(response.status).toBe(400);
  });

  it('passes service errors through and turns throws into 500', async () => {
    vi.mocked(draftListingService).mockResolvedValueOnce({ data: { error: 'RATE_LIMITED' }, status: 429 });
    expect((await call([['text', 'x']])).status).toBe(429);

    vi.mocked(draftListingService).mockRejectedValueOnce(new Error('api down'));
    expect((await call([['text', 'x']])).status).toBe(500);
  });
});
