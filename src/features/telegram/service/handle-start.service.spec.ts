import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/telegram/repository/link', () => ({ linkRepository: { find: vi.fn(), save: vi.fn(), saveChatToken: vi.fn() } }));
vi.mock('@/shared/lib/telegram', () => ({ telegram: { sendMessage: vi.fn() } }));

import { linkRepository } from '@/features/telegram/repository/link';
import { type TelegramLink } from '@/features/telegram/types/telegram';
import { telegram } from '@/shared/lib/telegram';

import { handleStartService } from './handle-start.service';

const TOKEN = 'b'.repeat(32);
const params = { chatId: 7, from: { id: 42, firstName: 'Nika' }, text: `/start ${TOKEN}` };
const pending = (purpose: TelegramLink['purpose']): TelegramLink => ({ purpose, status: 'pending', createdAt: Date.now() });
const sentText = () => vi.mocked(telegram.sendMessage).mock.lastCall?.[1];

describe('handleStartService', () => {
  beforeEach(() => vi.clearAllMocks());

  it('signs a seller in: confirms the link with their Telegram identity', async () => {
    vi.mocked(linkRepository.find).mockResolvedValue(pending('seller-sign-in'));

    await expect(handleStartService(params)).resolves.toEqual({ data: { handled: true }, status: 200 });
    expect(linkRepository.save).toHaveBeenCalledWith(
      TOKEN,
      expect.objectContaining({ status: 'confirmed', telegramUserId: 42, chatId: 7, firstName: 'Nika' }),
      expect.any(Number),
    );
    expect(sentText()).toContain("You're signed in");
    expect(linkRepository.saveChatToken).not.toHaveBeenCalled();
  });

  it('asks a buyer to share their phone with a contact button, and remembers the chat', async () => {
    vi.mocked(linkRepository.find).mockResolvedValue(pending('buyer-phone'));

    await handleStartService(params);

    expect(linkRepository.save).toHaveBeenCalledWith(TOKEN, expect.objectContaining({ status: 'awaiting-contact', chatId: 7 }), expect.any(Number));
    expect(linkRepository.saveChatToken).toHaveBeenCalledWith(7, TOKEN, expect.any(Number));
    const markup = vi.mocked(telegram.sendMessage).mock.lastCall?.[2];
    expect(markup).toMatchObject({ keyboard: [[{ request_contact: true }]], one_time_keyboard: true });
  });

  it.each([
    { name: 'unknown', link: null },
    { name: 'already used', link: { ...pending('seller-sign-in'), status: 'confirmed' as const } },
  ])('refuses an $name link without saving', async ({ link }) => {
    vi.mocked(linkRepository.find).mockResolvedValue(link);

    await handleStartService(params);

    expect(sentText()).toContain('expired or was already used');
    expect(linkRepository.save).not.toHaveBeenCalled();
  });

  it('greets a plain /start without touching links', async () => {
    await handleStartService({ ...params, text: '/start' });

    expect(sentText()).toContain('Start from the website');
    expect(linkRepository.find).not.toHaveBeenCalled();
  });
});
