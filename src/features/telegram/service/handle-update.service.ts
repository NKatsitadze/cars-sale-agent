import 'server-only';

import { DEMO_DEAL, DEMO_DEAL_COMMAND, LISTING_CALLBACK_PREFIX } from '@/features/telegram/constants/telegram';
import { handleContactService } from '@/features/telegram/service/handle-contact.service';
import { handleDealButtonService } from '@/features/telegram/service/handle-deal-button.service';
import { handleListingButtonService } from '@/features/telegram/service/handle-listing-button.service';
import { handleStartService } from '@/features/telegram/service/handle-start.service';
import { sendDealMessageService } from '@/features/telegram/service/send-deal-message.service';
import { type HandleUpdateServiceParams, type TelegramUpdateResult } from '@/features/telegram/types/telegram';
import { env } from '@/shared/lib/env';
import { type ServiceResult } from '@/shared/types/common';

const IGNORED: ServiceResult<TelegramUpdateResult> = { data: { handled: false }, status: 200 };

/** Routes one Telegram update. Only private chats are handled; everything else is acknowledged and ignored. */
export async function handleUpdateService({ update }: HandleUpdateServiceParams): Promise<ServiceResult<TelegramUpdateResult>> {
  const { message, callback_query: callback } = update;

  if (callback) {
    const source = callback.message;
    const params = {
      callbackQueryId: callback.id,
      data: callback.data,
      message: source && { chatId: source.chat.id, messageId: source.message_id, text: source.text ?? '' },
    };
    return callback.data?.startsWith(`${LISTING_CALLBACK_PREFIX}:`) ? handleListingButtonService(params) : handleDealButtonService(params);
  }

  if (!message?.from || message.chat.type !== 'private') return IGNORED;
  const chatId = message.chat.id;

  if (message.contact) {
    const contact = { phoneNumber: message.contact.phone_number, userId: message.contact.user_id };
    return handleContactService({ chatId, fromId: message.from.id, contact });
  }

  const text = message.text?.trim() ?? '';
  if (text === DEMO_DEAL_COMMAND && env.get().NODE_ENV !== 'production') {
    await sendDealMessageService({ chatId, deal: DEMO_DEAL });
    return { data: { handled: true }, status: 200 };
  }
  if (text.startsWith('/start')) {
    return handleStartService({ chatId, from: { id: message.from.id, firstName: message.from.first_name }, text });
  }
  return IGNORED;
}
