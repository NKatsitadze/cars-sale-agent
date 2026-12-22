import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/telegram/repository/link', () => ({ linkRepository: { find: vi.fn() } }));

import { linkRepository } from '@/features/telegram/repository/link';

import { getLinkStatusService } from './get-link-status.service';

describe('getLinkStatusService', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns only the status, never the phone or Telegram ids', async () => {
    vi.mocked(linkRepository.find).mockResolvedValue({
      purpose: 'buyer-phone', status: 'confirmed', createdAt: 1, telegramUserId: 42, chatId: 42, phone: '+995555000000',
    });

    await expect(getLinkStatusService({ token: 't' })).resolves.toEqual({ data: { status: 'confirmed' }, status: 200 });
    expect(linkRepository.find).toHaveBeenCalledWith('t');
  });

  it('answers expired for an unknown or expired token', async () => {
    vi.mocked(linkRepository.find).mockResolvedValue(null);

    await expect(getLinkStatusService({ token: 't' })).resolves.toEqual({ data: { status: 'expired' }, status: 200 });
  });
});
