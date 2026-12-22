import 'server-only';

import { userRepository } from '@/features/auth/repository/user';
import { dealRepository } from '@/features/deals/repository/deal';
import { notifyBuyerService } from '@/features/deals/service/notify-buyer.service';
import { type StoredDeal } from '@/features/deals/types/deal';
import { CHECK_IN_BATCH } from '@/features/listings/constants/check-in';
import { listingRepository } from '@/features/listings/repository/listing';
import { carTitle } from '@/features/listings/utils/car-title';
import { formatPrice } from '@/features/listings/utils/format-price';
import { sendServerErrorToSentry } from '@/shared/lib/sentry';
import { telegram } from '@/shared/lib/telegram';
import { type ServiceResult } from '@/shared/types/common';

/** Removes the expired deal's buttons in the seller's chat and says why. Best effort: an old message may be gone. */
async function tellSeller(deal: StoredDeal, title: string): Promise<void> {
  const seller = await userRepository.findById(deal.sellerId);
  if (!seller) return;
  try {
    if (deal.sellerMessageId) await telegram.editMessageReplyMarkup(seller.telegramChatId, deal.sellerMessageId);
    const amount = deal.kind === 'trade' ? 'trade offer' : formatPrice(deal.price, deal.currency);
    const text = `⌛ ${deal.buyer.name || 'A buyer'}'s ${amount} for your ${title} expired after 48 hours without an answer.`;
    await telegram.sendMessage(seller.telegramChatId, text);
  } catch (error) {
    sendServerErrorToSentry(error, { source: 'expire-deals' });
  }
}

/** Hourly: deals the seller didn't answer within 48 hours expire, and both sides are told. */
export async function expireDealsService({ now }: { now: Date }): Promise<ServiceResult<{ expired: number }>> {
  const due = await dealRepository.findExpired(now, CHECK_IN_BATCH);
  let expired = 0;
  for (const deal of due) {
    const updated = await dealRepository.transition(deal._id, ['sent'], 'expired');
    if (!updated) continue;
    const listing = await listingRepository.findById(deal.listingId);
    const title = listing ? carTitle(listing.car) : 'car';
    await notifyBuyerService({ deal: updated, notice: 'expired', carTitle: title });
    await tellSeller(updated, title);
    expired += 1;
  }
  return { data: { expired }, status: 200 };
}
