import 'server-only';

import { conversationRepository } from '@/features/chat/repository/conversation';
import { reviewTradeService } from '@/features/chat/service/review-trade.service';
import { type AgentToolOutput, type AgentToolServiceParams } from '@/features/chat/types/chat';
import { checkCurrency } from '@/features/chat/utils/check-currency';
import { checkTrade } from '@/features/chat/utils/check-trade';
import { dealStatusOutput } from '@/features/chat/utils/deal-status-output';
import { type SubmitTradeInputType } from '@/features/chat/validations/agent-tools';
import { dealRepository } from '@/features/deals/repository/deal';
import { sendDealService } from '@/features/deals/service/send-deal.service';
import { tradeWorth } from '@/features/deals/utils/trade-worth';
import { MAX_REFUSED_TRADES } from '@/features/negotiation/constants/negotiation';
import { negotiationRepository } from '@/features/negotiation/repository/negotiation';
import { getBuyerTermsService } from '@/features/negotiation/service/get-buyer-terms.service';
import { type ServiceResult } from '@/shared/types/common';

const ok = (output: AgentToolOutput) => ({ data: output, status: 200 });

/** The same words for an unsuitable item and for one that doesn't reach the minimum, so the reply says nothing about the minimum. */
const REVIEW_REPLY = {
  absurd: { result: 'not_worth_sending', next: "The seller won't consider this trade. Say so politely; a cash offer or a different trade is welcome." },
  cash: { result: 'cash_offer', next: 'This is an offer of money, not a trade. Call make_offer with the amount the buyer named.' },
  scam: { result: 'scam_pattern', next: "This looks like a scam pattern; it won't be passed on. The seller only meets at a viewing, no payment first." },
} as const;

const SENT_REPLY = {
  sent: 'Sent. The seller decides on the trade and will call the buyer on their verified number.',
  refused: REVIEW_REPLY.absurd.next,
  not_for_sale: "This car isn't taking offers any more. Nothing was sent. Tell the buyer and thank them.",
  already_sent: "This buyer's deal was already sent to the seller.",
  not_sent: "The seller couldn't be reached just now and nothing was sent. Ask the buyer to try again in a few minutes.",
} as const;

/**
 * The submit_trade tool. Code rules first, then a quick model check; absurd and scam trades never reach the seller,
 * and anything unclear does (the seller decides). The buyer's own value for the item plus the cash must reach the
 * minimum, and a few refused trades are the limit, so values can't be tried until one fits. One deal per buyer and car.
 */
export async function submitTradeService({
  listing,
  conversation,
  input,
}: AgentToolServiceParams<SubmitTradeInputType>): Promise<ServiceResult<AgentToolOutput>> {
  if (!conversation.buyer) {
    await conversationRepository.requestVerification(conversation._id);
    return ok({
      result: 'needs_verification',
      next:
        "Before a trade offer the buyer verifies their phone number (under the chat). Say only that you'll check the trade after that. " +
        'Once they have, call submit_trade again with the same details.',
    });
  }
  const negotiation = await negotiationRepository.findOrStart(listing, conversation.buyer.phone);
  if (negotiation.dealId) return ok(dealStatusOutput((await dealRepository.findById(negotiation.dealId))?.status ?? 'sent'));

  const { data: terms } = await getBuyerTermsService({ listing, negotiation });
  if ('error' in terms) return { data: terms, status: 500 };
  const { askingPrice, currency, floorPrice } = terms;
  const listingForBuyer = { ...listing, askingPrice, currency };

  const stopped = checkTrade(listingForBuyer, input) ?? checkCurrency(input.currency, currency, conversation.messages);
  if (stopped) return ok(stopped);
  if ((negotiation.refusedTrades ?? 0) >= MAX_REFUSED_TRADES) {
    return ok({ result: 'no_more_trades', next: "This buyer can't send more trades for this car. Say so politely; a cash offer is still welcome." });
  }

  const trade = { item: input.item, itemValue: input.item_value, cashFromBuyer: input.cash_from_buyer, cashFromSeller: input.cash_from_seller };
  if (tradeWorth(trade) < floorPrice) {
    await negotiationRepository.countRefusedTrade(negotiation._id);
    return ok(REVIEW_REPLY.absurd);
  }

  const { data: review } = await reviewTradeService(listingForBuyer, input);
  if ('error' in review) return { data: review, status: 500 };
  if (review.verdict !== 'forward') {
    if (review.verdict !== 'cash') await negotiationRepository.countRefusedTrade(negotiation._id);
    return ok(REVIEW_REPLY[review.verdict]);
  }

  const { data } = await sendDealService({ listing, conversation, kind: 'trade', price: input.cash_from_buyer, viewingTime: input.viewing_time, trade });
  if ('error' in data) return { data, status: 500 };
  return ok({ result: data.result, next: SENT_REPLY[data.result] });
}
