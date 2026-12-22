import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/auth/service/telegram-sign-in.service', () => ({ telegramSignInService: vi.fn() }));

import { telegramSignInService } from '@/features/auth/service/telegram-sign-in.service';

import { POST } from './route';

const TOKEN = 'e'.repeat(32);
const call = (body: unknown) => POST(new Request('http://localhost/api/auth/telegram', { method: 'POST', body: JSON.stringify(body) }), undefined);

describe('POST /api/auth/telegram', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  it('signs the seller in', async () => {
    const user = { id: 'u1', name: 'Nika', role: 'user' as const };
    vi.mocked(telegramSignInService).mockResolvedValue({ data: { user }, status: 200 });

    const response = await call({ token: TOKEN });

    await expect(response.json()).resolves.toEqual({ user });
    expect(telegramSignInService).toHaveBeenCalledWith({ token: TOKEN });
  });

  it('passes a refused link through', async () => {
    vi.mocked(telegramSignInService).mockResolvedValue({ data: { error: 'LINK_NOT_CONFIRMED' }, status: 401 });

    expect((await call({ token: TOKEN })).status).toBe(401);
  });

  it('rejects a malformed token without calling the service', async () => {
    expect((await call({ token: 'nope' })).status).toBe(400);
    expect(telegramSignInService).not.toHaveBeenCalled();
  });

  it('returns 500 when the service throws', async () => {
    vi.mocked(telegramSignInService).mockRejectedValue(new Error('mongo down'));

    expect((await call({ token: TOKEN })).status).toBe(500);
  });
});
