import 'server-only';

import { conversationRepository } from '@/features/chat/repository/conversation';
import { type AgentToolOutput, type AgentToolServiceParams } from '@/features/chat/types/chat';
import { checkViewingTime } from '@/features/chat/utils/check-viewing-time';
import { dealStatusOutput } from '@/features/chat/utils/deal-status-output';
import { type ProposeDealInputType } from '@/features/chat/validations/agent-tools';
import { DEAL_EXPIRY_HOURS } from '@/features/deals/constants/deals';
import { dealRepository } from '@/features/deals/repository/deal';
import { sendDealService } from '@/features/deals/service/send-deal.service';
import { negotiationRepository } from '@/features/negotiation/repository/negotiation';
import { outcomeKind } from '@/features/negotiation/utils/outcome-kind';
import { type ServiceResult } from '@/shared/types/common';

const ok = (output: AgentToolOutput) => ({ data: output, status: 200 });

const RESULTS = {
  sent: `Sent. The seller will call the buyer on their verified number. An unanswered deal expires after ${DEAL_EXPIRY_HOURS} hours.`,
  already_sent: 'This deal was already sent to the seller, who will call the buyer.',
  refused: 'There is no deal at that price and the negotiation is closed. Thank the buyer politely.',
  not_for_sale: "This car isn't taking offers any more. Nothing was sent. Tell the buyer and thank them.",
  not_sent: "The seller couldn't be reached just now and nothing was sent. Ask the buyer to try again in a few minutes.",
} as const;

/**
 * The propose_deal tool: sends the seller the agreed deal (or offer) in Telegram with the buyer's verified phone. The
 * price comes from the stored negotiation outcome, never from the model.
 */
export async function proposeDealService({
  listing,
  conversation,
  input,
}: AgentToolServiceParams<ProposeDealInputType>): Promise<ServiceResult<AgentToolOutput>> {
  const { buyer } = conversation;
  if (!buyer) {
    // Shows the phone check under the chat, as make_offer does.
    await conversationRepository.requestVerification(conversation._id);
    return ok({ result: 'needs_verification', next: 'The buyer must verify their phone number first, with the button under the chat.' });
  }

  const negotiation = await negotiationRepository.find(listing._id, buyer.phone);
  if (negotiation?.dealId) {
    const deal = await dealRepository.findById(negotiation.dealId);
    return ok(dealStatusOutput(deal?.status ?? 'sent'));
  }
  if (!negotiation?.outcome) return ok({ result: 'not_agreed', next: 'Nothing is agreed yet. Prices go through make_offer first.' });

  const wrongTime = checkViewingTime(input.viewing_time);
  if (wrongTime) return ok(wrongTime);

  const { price } = negotiation.outcome;
  const kind = outcomeKind(negotiation.outcome, listing.dealType);
  const { data } = await sendDealService({ listing, conversation, kind, price, viewingTime: input.viewing_time, trade: null });
  if ('error' in data) return { data, status: 500 };
  return ok({ result: data.result, next: RESULTS[data.result] });
}
