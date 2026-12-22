import 'server-only';

import { userRepository } from '@/features/auth/repository/user';
import { CHECK_IN_ANSWER_DAYS, CHECK_IN_BATCH, DAY_MS } from '@/features/listings/constants/check-in';
import { listingRepository } from '@/features/listings/repository/listing';
import { changeListingStatusService } from '@/features/listings/service/change-listing-status.service';
import { carTitle } from '@/features/listings/utils/car-title';
import { listingButtons } from '@/features/telegram/utils/listing-buttons';
import { sendServerErrorToSentry } from '@/shared/lib/sentry';
import { telegram } from '@/shared/lib/telegram';
import { type ServiceResult } from '@/shared/types/common';

/** Hourly: a check-in unanswered for 3 days pauses the link (buyers can't chat), and the seller gets a Resume button. */
export async function pauseUnansweredService({ now }: { now: Date }): Promise<ServiceResult<{ paused: number }>> {
  const due = await listingRepository.findUnansweredCheckIns(new Date(now.getTime() - CHECK_IN_ANSWER_DAYS * DAY_MS), CHECK_IN_BATCH);
  for (const listing of due) {
    await changeListingStatusService({ listing, status: 'paused' });
    const seller = await userRepository.findById(listing.sellerId);
    if (!seller) continue;
    const text = `⏸ We paused the link for your ${carTitle(listing.car)} because we didn't hear back. Buyers can see the car but can't chat.`;
    await telegram.sendMessage(seller.telegramChatId, text, listingButtons(listing._id.toString(), 'paused')).catch((error: unknown) => {
      sendServerErrorToSentry(error, { source: 'pause-unanswered' });
    });
  }
  return { data: { paused: due.length }, status: 200 };
}
