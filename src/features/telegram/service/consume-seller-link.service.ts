import 'server-only';

import { linkRepository } from '@/features/telegram/repository/link';
import { type ConsumeSellerLinkServiceParams, type TelegramSellerIdentity } from '@/features/telegram/types/telegram';
import { type ServiceResult } from '@/shared/types/common';

/** Uses up a confirmed seller sign-in link (one time only) and returns who confirmed it in Telegram. */
export async function consumeSellerLinkService({ token }: ConsumeSellerLinkServiceParams): Promise<ServiceResult<TelegramSellerIdentity>> {
  const link = await linkRepository.find(token);
  const { telegramUserId, chatId } = link ?? {};
  if (!link || link.purpose !== 'seller-sign-in' || link.status !== 'confirmed' || !telegramUserId || !chatId) {
    return { data: { error: 'LINK_NOT_CONFIRMED' }, status: 401 };
  }

  await linkRepository.delete(token);
  return { data: { telegramUserId, chatId, firstName: link.firstName ?? '' }, status: 200 };
}
