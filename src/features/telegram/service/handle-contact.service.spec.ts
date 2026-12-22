import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/telegram/repository/link', () => ({
  linkRepository: { findChatToken: vi.fn(), find: vi.fn(), save: vi.fn(), deleteChatToken: vi.fn() },
}));
vi.mock('@/shared/lib/telegram', () => ({ telegram: { sendMessage: vi.fn() } }));

import { linkRepository } from '@/features/telegram/repository/link';
import { type TelegramLink } from '@/features/telegram/types/telegram';
import { telegram } from '@/shared/lib/telegram';

import { handleContactService } from './handle-contact.service';

const TOKEN = 'c'.repeat(32);
const awaiting: TelegramLink = { purpose: 'buyer-phone', status: 'awaiting-contact', createdAt: Date.now(), chatId: 7 };
const own = { chatId: 7, fromId: 42, contact: { phoneNumber: '995555123456', userId: 42 } };
const sent = () => vi.mocked(telegram.sendMessage).mock.lastCall;

describe('handleContactService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(linkRepository.findChatToken).mockResolvedValue(TOKEN);
    vi.mocked(linkRepository.find).mockResolvedValue(awaiting);
  });

  it("confirms the buyer's own number and removes the keyboard", async () => {
    await expect(handleContactService(own)).resolves.toEqual({ data: { handled: true }, status: 200 });

    expect(linkRepository.save).toHaveBeenCalledWith(TOKEN, { ...awaiting, status: 'confirmed', phone: '+995555123456' }, expect.any(Number));
    expect(linkRepository.deleteChatToken).toHaveBeenCalledWith(7);
    expect(sent()?.[1]).toContain('your number is verified');
    expect(sent()?.[2]).toEqual({ remove_keyboard: true });
  });

  it.each([
    { name: "someone else's contact", contact: { phoneNumber: '995555999999', userId: 99 } },
    { name: 'a contact without a Telegram account', contact: { phoneNumber: '995555999999' } },
  ])('refuses $name', async ({ contact }) => {
    await handleContactService({ ...own, contact });

    expect(sent()?.[1]).toContain('share your own number');
    expect(linkRepository.save).not.toHaveBeenCalled();
  });

  it.each([
    { name: 'no link for this chat', token: null, link: awaiting },
    { name: 'an expired link', token: TOKEN, link: null },
    { name: 'a link not waiting for a contact', token: TOKEN, link: { ...awaiting, status: 'confirmed' as const } },
  ])('says there is nothing to verify when there is $name', async ({ token, link }) => {
    vi.mocked(linkRepository.findChatToken).mockResolvedValue(token);
    vi.mocked(linkRepository.find).mockResolvedValue(link);

    await handleContactService(own);

    expect(sent()?.[1]).toContain('nothing to verify');
    expect(linkRepository.save).not.toHaveBeenCalled();
  });
});
