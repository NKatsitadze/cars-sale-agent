import 'server-only';

import { type SendDealMessageServiceParams } from '@/features/telegram/types/telegram';
import { buildDealMessage } from '@/features/telegram/utils/build-deal-message';
import { telegram } from '@/shared/lib/telegram';
import { type ServiceResult } from '@/shared/types/common';

/** Sends a seller their deal message with the Decline / In progress buttons, and returns its id (edited on expiry). */
export async function sendDealMessageService({ chatId, deal }: SendDealMessageServiceParams): Promise<ServiceResult<{ messageId: number }>> {
  const { text, replyMarkup } = buildDealMessage(deal);
  const messageId = await telegram.sendMessage(chatId, text, replyMarkup);
  return { data: { messageId }, status: 200 };
}
