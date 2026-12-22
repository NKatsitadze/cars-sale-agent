import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/telegram/repository/link', () => ({ linkRepository: { find: vi.fn(), delete: vi.fn() } }));

import { linkRepository } from '@/features/telegram/repository/link';
import { type TelegramLink } from '@/features/telegram/types/telegram';

import { consumeSellerLinkService } from './consume-seller-link.service';

const confirmed: TelegramLink = { purpose: 'seller-sign-in', status: 'confirmed', createdAt: 1, telegramUserId: 42, chatId: 7, firstName: 'Nika' };
const REFUSED = { data: { error: 'LINK_NOT_CONFIRMED' }, status: 401 };

describe('consumeSellerLinkService', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns the Telegram identity and deletes the link so it works only once', async () => {
    vi.mocked(linkRepository.find).mockResolvedValue(confirmed);

    await expect(consumeSellerLinkService({ token: 't' })).resolves.toEqual({ data: { telegramUserId: 42, chatId: 7, firstName: 'Nika' }, status: 200 });
    expect(linkRepository.delete).toHaveBeenCalledWith('t');
  });

  it.each([
    { name: 'a missing link', link: null },
    { name: 'a buyer link', link: { ...confirmed, purpose: 'buyer-phone' as const } },
    { name: 'an unconfirmed link', link: { ...confirmed, status: 'pending' as const } },
    { name: 'a link without a Telegram id', link: { ...confirmed, telegramUserId: undefined } },
  ])('refuses $name without deleting anything', async ({ link }) => {
    vi.mocked(linkRepository.find).mockResolvedValue(link);

    await expect(consumeSellerLinkService({ token: 't' })).resolves.toEqual(REFUSED);
    expect(linkRepository.delete).not.toHaveBeenCalled();
  });
});
