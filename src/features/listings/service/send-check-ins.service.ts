import 'server-only';

import { userRepository } from '@/features/auth/repository/user';
import { CHECK_IN_AFTER_DAYS, CHECK_IN_ANSWER_DAYS, CHECK_IN_BATCH, DAY_MS } from '@/features/listings/constants/check-in';
import { listingRepository } from '@/features/listings/repository/listing';
import { carTitle } from '@/features/listings/utils/car-title';
import { listingButtons } from '@/features/telegram/utils/listing-buttons';
import { sendServerErrorToSentry } from '@/shared/lib/sentry';
import { telegram } from '@/shared/lib/telegram';
import { type ServiceResult } from '@/shared/types/common';

/**
 * Hourly: cars not confirmed for 2 weeks get "still for sale?" in Telegram, so buyers never chat about a car that's
 * gone. Marked as sent only once the message is out; a failure is retried on the next run.
 */
export async function sendCheckInsService({ now }: { now: Date }): Promise<ServiceResult<{ sent: number }>> {
  const due = await listingRepository.findDueForCheckIn(new Date(now.getTime() - CHECK_IN_AFTER_DAYS * DAY_MS), CHECK_IN_BATCH);
  let sent = 0;
  for (const listing of due) {
    const seller = await userRepository.findById(listing.sellerId);
    if (!seller) continue;
    const text = [
      `Is your ${carTitle(listing.car)} still for sale?`,
      '',
      `Buyers see when you last confirmed the details. If you don't answer within ${CHECK_IN_ANSWER_DAYS} days, the link pauses.`,
    ].join('\n');
    try {
      await telegram.sendMessage(seller.telegramChatId, text, listingButtons(listing._id.toString(), 'check-in'));
      await listingRepository.markCheckInSent(listing._id, now);
      sent += 1;
    } catch (error) {
      sendServerErrorToSentry(error, { source: 'send-check-ins' });
    }
  }
  return { data: { sent }, status: 200 };
}
