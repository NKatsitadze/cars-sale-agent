import 'server-only';

import { decideDealService } from '@/features/deals/service/decide-deal.service';
import { type DealChoice, type HandleDealButtonServiceParams, type TelegramUpdateResult } from '@/features/telegram/types/telegram';
import { dealButtons } from '@/features/telegram/utils/deal-buttons';
import { parseDealCallback } from '@/features/telegram/utils/parse-deal-callback';
import { telegram } from '@/shared/lib/telegram';
import { type ServiceResult } from '@/shared/types/common';

const OUTCOME: Record<DealChoice, string> = {
  decline: '❌ You declined this deal. The buyer has been told.',
  progress: "📞 In progress: you're talking to this buyer. The car stays open to other buyers.",
  sold: '✅ Sold to this buyer. Your link now shows the car as sold.',
  'fell-through': "↩️ Didn't work out. Your car stays for sale.",
};

/**
 * A tap on a deal message button. The deal is decided in the deals feature (recorded, buyer told); here the message
 * gets the outcome and its next buttons. The `demo` deal (development only) just shows the flow.
 */
export async function handleDealButtonService({ callbackQueryId, data, message }: HandleDealButtonServiceParams): Promise<ServiceResult<TelegramUpdateResult>> {
  const callback = parseDealCallback(data);
  if (!callback || !message) {
    await telegram.answerCallbackQuery(callbackQueryId, 'This button no longer works.');
    return { data: { handled: false }, status: 200 };
  }

  if (callback.dealId !== 'demo') {
    const { data: result } = await decideDealService({ dealId: callback.dealId, decision: callback.choice, sellerChatId: message.chatId });
    if ('error' in result || !result.changed) {
      const text = 'error' in result ? 'This button no longer works.' : `This deal is already ${result.status.replace('-', ' ')}.`;
      await telegram.answerCallbackQuery(callbackQueryId, text);
      const stage = 'status' in result && result.status === 'in-progress' ? dealButtons(callback.dealId, 'in-progress') : undefined;
      await telegram.editMessageReplyMarkup(message.chatId, message.messageId, stage);
      return { data: { handled: false }, status: 200 };
    }
  }

  await telegram.answerCallbackQuery(callbackQueryId);
  const nextButtons = callback.choice === 'progress' ? dealButtons(callback.dealId, 'in-progress') : undefined;
  await telegram.editMessageText(message.chatId, message.messageId, `${message.text}\n\n${OUTCOME[callback.choice]}`, nextButtons);
  return { data: { handled: true }, status: 200 };
}
