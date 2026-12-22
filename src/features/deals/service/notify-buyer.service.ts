import 'server-only';

import { conversationRepository } from '@/features/chat/repository/conversation';
import { type NotifyBuyerServiceParams } from '@/features/deals/types/deal';
import { buyerNoticeText } from '@/features/deals/utils/buyer-notice-text';
import { sendServerErrorToSentry } from '@/shared/lib/sentry';
import { telegram } from '@/shared/lib/telegram';
import { type ServiceResult } from '@/shared/types/common';

/**
 * Tells the buyer where their deal stands: on the car's page (their chat) and, if they verified with Telegram, there. A buyer who blocked the
 * bot must not undo the seller's decision, so a Telegram failure is only reported.
 */
export async function notifyBuyerService({ deal, notice, carTitle }: NotifyBuyerServiceParams): Promise<ServiceResult<{ told: boolean }>> {
  await conversationRepository.setDealStatus(deal.conversationId, notice);
  if (deal.buyer.telegramChatId === null) return { data: { told: false }, status: 200 };
  try {
    await telegram.sendMessage(deal.buyer.telegramChatId, buyerNoticeText(notice, deal, carTitle));
    return { data: { told: true }, status: 200 };
  } catch (error) {
    sendServerErrorToSentry(error, { source: 'notify-buyer' });
    return { data: { told: false }, status: 200 };
  }
}
