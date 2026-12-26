import 'server-only';

import { userRepository } from '@/features/auth/repository/user';
import { conversationRepository } from '@/features/chat/repository/conversation';
import { DEAL_EXPIRY_HOURS } from '@/features/deals/constants/deals';
import { dealRepository } from '@/features/deals/repository/deal';
import { type SendDealResult, type SendDealServiceParams } from '@/features/deals/types/deal';
import { tradeWorth } from '@/features/deals/utils/trade-worth';
import { listingRepository } from '@/features/listings/repository/listing';
import { listingFloorRepository } from '@/features/listings/repository/listing-floor';
import { carTitle } from '@/features/listings/utils/car-title';
import { negotiationRepository } from '@/features/negotiation/repository/negotiation';
import { sendDealMessageService } from '@/features/telegram/service/send-deal-message.service';
import { sendServerErrorToSentry } from '@/shared/lib/sentry';
import { type ServiceResult } from '@/shared/types/common';

/**
 * The only way to a seller, so the last check is here: the car must still be for sale, and the price (or a trade's worth)
 * must reach the seller's minimum, read again just before sending, whatever happened earlier in the chat.
 *
 * Records a deal, offer or trade and sends it to the seller in Telegram with the buyer's verified phone. One deal per
 * buyer and car, across all their devices (an atomic claim on their negotiation). If Telegram fails, everything is
 * undone so the buyer can try again.
 */
export async function sendDealService({
  listing,
  conversation,
  kind,
  price,
  viewingTime,
  trade,
}: SendDealServiceParams): Promise<ServiceResult<SendDealResult>> {
  const { buyer } = conversation;
  if (!buyer) throw new Error('A deal needs a verified buyer');
  const seller = await userRepository.findById(listing.sellerId);
  if (!seller) throw new Error(`Seller of listing ${listing._id.toString()} not found`);

  const negotiation = await negotiationRepository.findOrStart(listing._id, buyer.phone, listing.askingPrice);
  if (negotiation.dealId) return { data: { result: 'already_sent' }, status: 200 };

  const current = await listingRepository.findById(listing._id);
  if (current?.status !== 'active') return { data: { result: 'not_for_sale' }, status: 200 };
  const floorPrice = await listingFloorRepository.findFloor(listing._id);
  if (floorPrice === null) throw new Error(`Listing ${listing._id.toString()} has no floor`);
  if ((trade ? tradeWorth(trade) : price) < floorPrice) {
    await negotiationRepository.close(negotiation._id);
    sendServerErrorToSentry(new Error(`A ${kind} below the minimum was stopped (listing ${listing._id.toString()})`), { source: 'send-deal' });
    return { data: { result: 'refused' }, status: 200 };
  }

  const now = new Date();
  const acceptedFlaws = listing.flaws.map((flaw) => `${flaw.description} (${flaw.location})`);
  const dealId = await dealRepository.create({
    listingId: listing._id, sellerId: listing.sellerId, negotiationId: negotiation._id, conversationId: conversation._id,
    kind, price, askingPrice: listing.askingPrice, currency: listing.currency, trade, acceptedFlaws, viewingTime,
    buyer: { name: buyer.name, phone: buyer.phone, telegramChatId: buyer.telegramChatId }, status: 'sent', sellerMessageId: null, closedAt: null,
    createdAt: now, updatedAt: now, expiresAt: new Date(now.getTime() + DEAL_EXPIRY_HOURS * 3_600_000),
  });
  if (!(await negotiationRepository.claimDeal(negotiation._id, dealId))) {
    await dealRepository.delete(dealId);
    return { data: { result: 'already_sent' }, status: 200 };
  }

  try {
    const { data } = await sendDealMessageService({
      chatId: seller.telegramChatId,
      deal: {
        dealId: dealId.toString(), kind, carTitle: carTitle(listing.car), buyerName: buyer.name || 'Buyer', buyerPhone: buyer.phone,
        price, askingPrice: listing.askingPrice, currency: listing.currency, acceptedFlaws, viewingTime, trade,
      },
    });
    if ('messageId' in data) await dealRepository.setSellerMessage(dealId, data.messageId);
  } catch (error) {
    await negotiationRepository.releaseDeal(negotiation._id);
    await dealRepository.delete(dealId);
    sendServerErrorToSentry(error, { source: 'send-deal' });
    return { data: { result: 'not_sent' }, status: 200 };
  }

  await conversationRepository.setDealStatus(conversation._id, 'sent');
  return { data: { result: 'sent' }, status: 200 };
}
