import 'server-only';

import { ObjectId } from 'mongodb';

import { userRepository } from '@/features/auth/repository/user';
import { conversationRepository } from '@/features/chat/repository/conversation';
import { dealRepository } from '@/features/deals/repository/deal';
import { notifyBuyerService } from '@/features/deals/service/notify-buyer.service';
import { type DealDecision, type DealStatus, type DecideDealResult, type DecideDealServiceParams } from '@/features/deals/types/deal';
import { listingRepository } from '@/features/listings/repository/listing';
import { changeListingStatusService } from '@/features/listings/service/change-listing-status.service';
import { carTitle } from '@/features/listings/utils/car-title';
import { type ServiceResult } from '@/shared/types/common';

/** Which statuses each button may move a deal from, and to. A tap on a deal that moved on already changes nothing. */
const MOVES: Record<DealDecision, { from: DealStatus[]; to: DealStatus }> = {
  decline: { from: ['sent'], to: 'declined' },
  progress: { from: ['sent'], to: 'in-progress' },
  sold: { from: ['in-progress'], to: 'sold' },
  'fell-through': { from: ['in-progress'], to: 'fell-through' },
};

/**
 * The seller's tap on a deal message. Only the seller's own chat can decide (the message only went there, but the
 * callback is checked anyway). In progress stops the 48 h expiry; Sold marks the car sold and closes its other deals.
 */
export async function decideDealService({ dealId, decision, sellerChatId }: DecideDealServiceParams): Promise<ServiceResult<DecideDealResult>> {
  const deal = ObjectId.isValid(dealId) ? await dealRepository.findById(new ObjectId(dealId)) : null;
  if (!deal) return { data: { error: 'NOT_FOUND' }, status: 404 };
  const seller = await userRepository.findById(deal.sellerId);
  if (seller?.telegramChatId !== sellerChatId) return { data: { error: 'FORBIDDEN' }, status: 403 };

  const { from, to } = MOVES[decision];
  const updated = await dealRepository.transition(deal._id, from, to);
  if (!updated) return { data: { status: deal.status, changed: false }, status: 200 };

  const listing = await listingRepository.findById(deal.listingId);
  const title = listing ? carTitle(listing.car) : 'car';
  if (to === 'declined' || to === 'in-progress') await notifyBuyerService({ deal: updated, notice: to, carTitle: title });
  else await conversationRepository.setDealStatus(deal.conversationId, to);
  if (to === 'sold' && listing && listing.status !== 'sold') {
    await changeListingStatusService({ listing, status: 'sold', exceptDealId: deal._id });
  }
  return { data: { status: to, changed: true }, status: 200 };
}
