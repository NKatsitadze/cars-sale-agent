import 'server-only';

import { linkRepository } from '@/features/telegram/repository/link';
import { type ConsumeBuyerLinkServiceParams, type TelegramBuyerIdentity } from '@/features/telegram/types/telegram';
import { type ServiceResult } from '@/shared/types/common';

/**
 * Uses up a confirmed buyer phone link (one time only) and returns the buyer's own verified number.
 * Refused with 409, not 401: buyers aren't signed in, and a 401 would send them to the seller sign-in page.
 */
export async function consumeBuyerLinkService({ token }: ConsumeBuyerLinkServiceParams): Promise<ServiceResult<TelegramBuyerIdentity>> {
  const link = await linkRepository.find(token);
  const { telegramUserId, chatId, phone } = link ?? {};
  if (!link || link.purpose !== 'buyer-phone' || link.status !== 'confirmed' || !telegramUserId || !chatId || !phone) {
    return { data: { error: 'LINK_NOT_CONFIRMED' }, status: 409 };
  }

  await linkRepository.delete(token);
  return { data: { telegramUserId, chatId, firstName: link.firstName ?? '', phone }, status: 200 };
}
