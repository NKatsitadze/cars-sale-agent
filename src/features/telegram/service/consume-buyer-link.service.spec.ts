import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/telegram/repository/link', () => ({ linkRepository: { find: vi.fn(), delete: vi.fn() } }));

import { linkRepository } from '@/features/telegram/repository/link';
import { type TelegramLink } from '@/features/telegram/types/telegram';

import { consumeBuyerLinkService } from './consume-buyer-link.service';

const confirmed: TelegramLink = {
  purpose: 'buyer-phone', status: 'confirmed', createdAt: 1, telegramUserId: 42, chatId: 7, firstName: 'Levan', phone: '+995555000000',
};
const REFUSED = { data: { error: 'LINK_NOT_CONFIRMED' }, status: 409 };

describe('consumeBuyerLinkService', () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns the buyer's verified number and deletes the link so it works only once", async () => {
    vi.mocked(linkRepository.find).mockResolvedValue(confirmed);

    await expect(consumeBuyerLinkService({ token: 't' })).resolves.toEqual({
      data: { telegramUserId: 42, chatId: 7, firstName: 'Levan', phone: '+995555000000' }, status: 200,
    });
    expect(linkRepository.delete).toHaveBeenCalledWith('t');
  });

  it.each([
    { name: 'a missing link', link: null },
    { name: 'a seller sign-in link', link: { ...confirmed, purpose: 'seller-sign-in' as const } },
    { name: 'a link still waiting for the contact', link: { ...confirmed, status: 'awaiting-contact' as const } },
    { name: 'a link without a phone', link: { ...confirmed, phone: undefined } },
  ])('refuses $name without deleting anything', async ({ link }) => {
    vi.mocked(linkRepository.find).mockResolvedValue(link);

    await expect(consumeBuyerLinkService({ token: 't' })).resolves.toEqual(REFUSED);
    expect(linkRepository.delete).not.toHaveBeenCalled();
  });
});
