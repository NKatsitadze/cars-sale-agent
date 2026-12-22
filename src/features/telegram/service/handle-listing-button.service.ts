import 'server-only';

import { ObjectId } from 'mongodb';

import { userRepository } from '@/features/auth/repository/user';
import { listingRepository } from '@/features/listings/repository/listing';
import { changeListingStatusService } from '@/features/listings/service/change-listing-status.service';
import { type HandleButtonServiceParams, type ListingChoice, type TelegramUpdateResult } from '@/features/telegram/types/telegram';
import { listingButtons } from '@/features/telegram/utils/listing-buttons';
import { parseListingCallback } from '@/features/telegram/utils/parse-listing-callback';
import { telegram } from '@/shared/lib/telegram';
import { type ServiceResult } from '@/shared/types/common';

const OUTCOME: Record<ListingChoice, string> = {
  keep: '✅ Thanks! Your link stays live, and buyers see today as "last updated".',
  pause: "⏸ Paused. Buyers can see the car but can't chat. Tap Resume when you're ready.",
  sold: '🏁 Marked as sold. Your link now shows the car as sold.',
  resume: '▶️ Live again. Buyers can chat and make offers.',
};
const STATUS = { pause: 'paused', sold: 'sold', resume: 'active' } as const;

/** A tap on a car's check-in or Resume button, from the seller's own chat only. Sold is final. */
export async function handleListingButtonService({ callbackQueryId, data, message }: HandleButtonServiceParams): Promise<ServiceResult<TelegramUpdateResult>> {
  const stale = async (text = 'This button no longer works.') => {
    await telegram.answerCallbackQuery(callbackQueryId, text);
    return { data: { handled: false }, status: 200 };
  };
  const callback = parseListingCallback(data);
  if (!callback || !message) return stale();
  const listing = await listingRepository.findById(new ObjectId(callback.listingId));
  const seller = listing && (await userRepository.findById(listing.sellerId));
  if (!listing || seller?.telegramChatId !== message.chatId) return stale();
  if (listing.status === 'sold') {
    await telegram.editMessageReplyMarkup(message.chatId, message.messageId);
    return stale('This car is already marked as sold.');
  }

  const { choice } = callback;
  if (choice === 'keep') await listingRepository.confirm(listing._id);
  else await changeListingStatusService({ listing, status: STATUS[choice] });

  await telegram.answerCallbackQuery(callbackQueryId);
  const buttons = choice === 'pause' ? listingButtons(listing._id.toString(), 'paused') : undefined;
  await telegram.editMessageText(message.chatId, message.messageId, `${message.text}\n\n${OUTCOME[choice]}`, buttons);
  return { data: { handled: true }, status: 200 };
}
