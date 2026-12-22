import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/telegram/repository/link', () => ({ linkRepository: { countCreated: vi.fn(), save: vi.fn() } }));
vi.mock('@/shared/lib/telegram', () => ({ telegram: { getUsername: vi.fn() } }));

import { linkRepository } from '@/features/telegram/repository/link';
import { telegram } from '@/shared/lib/telegram';

import { createLinkService } from './create-link.service';

describe('createLinkService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(linkRepository.countCreated).mockResolvedValue(1);
    vi.mocked(telegram.getUsername).mockResolvedValue('ShopAmbassadorBot');
  });

  it('stores a pending one-time token and returns its t.me link', async () => {
    const { data, status } = await createLinkService({ purpose: 'buyer-phone', ip: '1.2.3.4' });

    expect(status).toBe(201);
    const { token, url, expiresInSeconds } = data as { token: string; url: string; expiresInSeconds: number };
    expect(token).toMatch(/^[a-f0-9]{32}$/);
    expect(url).toBe(`https://t.me/ShopAmbassadorBot?start=${token}`);
    expect(expiresInSeconds).toBe(600);
    expect(linkRepository.countCreated).toHaveBeenCalledWith('1.2.3.4', 3_600);
    expect(linkRepository.save).toHaveBeenCalledWith(token, { purpose: 'buyer-phone', status: 'pending', createdAt: expect.any(Number) }, 600);
  });

  it('creates a different token every time', async () => {
    const first = await createLinkService({ purpose: 'seller-sign-in', ip: 'x' });
    const second = await createLinkService({ purpose: 'seller-sign-in', ip: 'x' });

    expect((first.data as { token: string }).token).not.toBe((second.data as { token: string }).token);
  });

  it('refuses after too many links from one address, without storing anything', async () => {
    vi.mocked(linkRepository.countCreated).mockResolvedValue(11);

    await expect(createLinkService({ purpose: 'buyer-phone', ip: 'x' })).resolves.toEqual({ data: { error: 'RATE_LIMITED' }, status: 429 });
    expect(linkRepository.save).not.toHaveBeenCalled();
  });

  it('lets repository errors propagate', async () => {
    vi.mocked(linkRepository.countCreated).mockRejectedValue(new Error('redis down'));

    await expect(createLinkService({ purpose: 'buyer-phone', ip: 'x' })).rejects.toThrow('redis down');
  });
});
