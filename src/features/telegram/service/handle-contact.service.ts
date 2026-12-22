import 'server-only';

import { linkRepository } from '@/features/telegram/repository/link';
import { type HandleContactServiceParams, type TelegramUpdateResult } from '@/features/telegram/types/telegram';
import { normalizePhone } from '@/features/telegram/utils/normalize-phone';
import { remainingLinkTtl } from '@/features/telegram/utils/remaining-link-ttl';
import { telegram } from '@/shared/lib/telegram';
import { type ServiceResult } from '@/shared/types/common';

const REMOVE_KEYBOARD = { remove_keyboard: true } as const;

/**
 * A shared contact. It only counts when it is the sender's own number (contact.user_id === sender id): Telegram
 * verified that number when the account was made. Someone else's forwarded contact is refused.
 */
export async function handleContactService({ chatId, fromId, contact }: HandleContactServiceParams): Promise<ServiceResult<TelegramUpdateResult>> {
  const handled = { data: { handled: true }, status: 200 };
  const token = await linkRepository.findChatToken(chatId);
  const link = token ? await linkRepository.find(token) : null;
  if (!token || !link || link.status !== 'awaiting-contact') {
    await telegram.sendMessage(chatId, 'There is nothing to verify right now. Please start again on the website.', REMOVE_KEYBOARD);
    return handled;
  }

  if (contact.userId !== fromId) {
    await telegram.sendMessage(chatId, 'Please share your own number, using the button below.');
    return handled;
  }

  await linkRepository.save(token, { ...link, status: 'confirmed', phone: normalizePhone(contact.phoneNumber) }, remainingLinkTtl(link));
  await linkRepository.deleteChatToken(chatId);
  await telegram.sendMessage(chatId, '✅ Thanks, your number is verified. You can go back to the website.', REMOVE_KEYBOARD);
  return handled;
}
