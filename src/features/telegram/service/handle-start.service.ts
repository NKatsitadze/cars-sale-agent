import 'server-only';

import { linkRepository } from '@/features/telegram/repository/link';
import { type HandleStartServiceParams, type TelegramUpdateResult } from '@/features/telegram/types/telegram';
import { parseStartToken } from '@/features/telegram/utils/parse-start-token';
import { remainingLinkTtl } from '@/features/telegram/utils/remaining-link-ttl';
import { telegram } from '@/shared/lib/telegram';
import { type ServiceResult } from '@/shared/types/common';

const SHARE_PHONE_KEYBOARD = {
  keyboard: [[{ text: '📱 Share my phone number', request_contact: true }]],
  one_time_keyboard: true,
  resize_keyboard: true,
};

/** `/start <token>` from a deep link: signs a seller in, or asks a buyer to share their phone number. */
export async function handleStartService({ chatId, from, text }: HandleStartServiceParams): Promise<ServiceResult<TelegramUpdateResult>> {
  const handled = { data: { handled: true }, status: 200 };
  const token = parseStartToken(text);
  if (!token) {
    await telegram.sendMessage(chatId, 'Hi! I deliver deals for cars sold with Car Sales Agent. Start from the website to connect.');
    return handled;
  }

  const link = await linkRepository.find(token);
  if (!link || link.status !== 'pending') {
    await telegram.sendMessage(chatId, 'This link has expired or was already used. Please start again on the website.');
    return handled;
  }

  const ttl = remainingLinkTtl(link);
  if (link.purpose === 'seller-sign-in') {
    await linkRepository.save(token, { ...link, status: 'confirmed', telegramUserId: from.id, chatId, firstName: from.firstName }, ttl);
    await telegram.sendMessage(chatId, "✅ You're signed in. You can go back to the website.\n\nDeals for your car will arrive in this chat.");
    return handled;
  }

  await linkRepository.save(token, { ...link, status: 'awaiting-contact', telegramUserId: from.id, chatId, firstName: from.firstName }, ttl);
  await linkRepository.saveChatToken(chatId, token, ttl);
  await telegram.sendMessage(
    chatId,
    'To make an offer, please share your phone number with the button below. The seller only gets it if you agree on a deal.',
    SHARE_PHONE_KEYBOARD,
  );
  return handled;
}
