import 'server-only';

import { conversationRepository } from '@/features/chat/repository/conversation';
import { reviewTradeService } from '@/features/chat/service/review-trade.service';
import { type AgentToolOutput, type AgentToolServiceParams } from '@/features/chat/types/chat';
import { checkTrade } from '@/features/chat/utils/check-trade';
import { dealStatusOutput } from '@/features/chat/utils/deal-status-output';
import { type SubmitTradeInputType } from '@/features/chat/validations/agent-tools';
import { dealRepository } from '@/features/deals/repository/deal';
import { sendDealService } from '@/features/deals/service/send-deal.service';
import { negotiationRepository } from '@/features/negotiation/repository/negotiation';
import { type ServiceResult } from '@/shared/types/common';

const ok = (output: AgentToolOutput) => ({ data: output, status: 200 });

const REVIEW_REPLY = {
  absurd: { result: 'not_worth_sending', next: "The seller won't consider this trade. Say so politely; a cash offer or a different trade is welcome." },
  scam: { result: 'scam_pattern', next: "This looks like a scam pattern; it won't be passed on. The seller only meets at a viewing, no payment first." },
} as const;

const SENT_REPLY = {
  sent: 'Sent. The seller decides on the trade and will call the buyer on their verified number.',
  already_sent: "This buyer's deal was already sent to the seller.",
  not_sent: "The seller couldn't be reached just now and nothing was sent. Ask the buyer to try again in a few minutes.",
} as const;

/**
 * The submit_trade tool. Code rules first, then a quick model check; absurd and scam trades never reach the seller,
 * and anything unclear does (the seller decides). One deal per buyer and car, trades included.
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
      next: 'Before a trade offer the buyer verifies their phone number (under the chat). Once they have, call submit_trade again with the same details.',
    });
  }
  const negotiation = await negotiationRepository.find(listing._id, conversation.buyer.phone);
  if (negotiation?.dealId) return ok(dealStatusOutput((await dealRepository.findById(negotiation.dealId))?.status ?? 'sent'));

  const stopped = checkTrade(listing, input);
  if (stopped) return ok(stopped);

  const { data: review } = await reviewTradeService(listing, input);
  if ('error' in review) return { data: review, status: 500 };
  if (review.verdict !== 'forward') return ok(REVIEW_REPLY[review.verdict]);

  const trade = { item: input.item, cashFromBuyer: input.cash_from_buyer, cashFromSeller: input.cash_from_seller };
  const { data } = await sendDealService({ listing, conversation, kind: 'trade', price: input.cash_from_buyer, viewingTime: input.viewing_time, trade });
  if ('error' in data) return { data, status: 500 };
  return ok({ result: data.result, next: SENT_REPLY[data.result] });
}
