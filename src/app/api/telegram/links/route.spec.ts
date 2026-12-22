import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/telegram/service/create-link.service', () => ({ createLinkService: vi.fn() }));

import { createLinkService } from '@/features/telegram/service/create-link.service';

import { POST } from './route';

const call = (body: unknown) =>
  POST(new Request('http://localhost/api/telegram/links', {
    method: 'POST',
    headers: { 'x-forwarded-for': '1.2.3.4, 10.0.0.1' },
    body: JSON.stringify(body),
  }), undefined);

describe('POST /api/telegram/links', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  it('creates a link for the caller address', async () => {
    const link = { token: 't', url: 'https://t.me/bot?start=t', expiresInSeconds: 600 };
    vi.mocked(createLinkService).mockResolvedValue({ data: link, status: 201 });

    const response = await call({ purpose: 'buyer-phone' });

    expect(response.status).toBe(201);
    await expect(response.json()).resolves.toEqual(link);
    expect(createLinkService).toHaveBeenCalledWith({ purpose: 'buyer-phone', ip: '1.2.3.4' });
  });

  it('passes the service error through', async () => {
    vi.mocked(createLinkService).mockResolvedValue({ data: { error: 'RATE_LIMITED' }, status: 429 });

    expect((await call({ purpose: 'seller-sign-in' })).status).toBe(429);
  });

  it('rejects an unknown purpose without calling the service', async () => {
    expect((await call({ purpose: 'admin' })).status).toBe(400);
    expect(createLinkService).not.toHaveBeenCalled();
  });

  it('returns 500 when the service throws', async () => {
    vi.mocked(createLinkService).mockRejectedValue(new Error('redis down'));

    expect((await call({ purpose: 'buyer-phone' })).status).toBe(500);
  });
});
