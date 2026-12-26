import 'server-only';

import { conversationRepository } from '@/features/chat/repository/conversation';
import { type AgentToolOutput, type AgentToolServiceParams } from '@/features/chat/types/chat';
import { checkCurrency } from '@/features/chat/utils/check-currency';
import { dealStatusOutput } from '@/features/chat/utils/deal-status-output';
import { describeMove } from '@/features/chat/utils/describe-move';
import { type MakeOfferInputType } from '@/features/chat/validations/agent-tools';
import { dealRepository } from '@/features/deals/repository/deal';
import { type StoredListing } from '@/features/listings/types/listing';
import { formatPrice } from '@/features/listings/utils/format-price';
import { negotiationRepository } from '@/features/negotiation/repository/negotiation';
import { getBuyerTermsService } from '@/features/negotiation/service/get-buyer-terms.service';
import { type NegotiationMove } from '@/features/negotiation/types/negotiation';
import { type NegotiationOutcome } from '@/features/negotiation/types/negotiation-record';
import { nextMove } from '@/features/negotiation/utils/next-move';
import { outcomeKind } from '@/features/negotiation/utils/outcome-kind';
import { type ServiceResult } from '@/shared/types/common';

const ok = (output: AgentToolOutput) => ({ data: output, status: 200 });

/** The price moved to another currency between two devices of one buyer: nothing is counted, so no number changes its meaning. */
const CHANGED_MEANWHILE = { result: 'try_again', next: 'The seller just changed this listing. Nothing was counted: ask the buyer to send their offer again.' };

/** What gets sent to the seller if the buyer goes ahead: an agreed price, or an offer for the seller to decide on. */
function toOutcome({ action, price }: NegotiationMove, dealType: StoredListing['dealType']): NegotiationOutcome | null {
  if (action === 'accept') return { kind: dealType === 'offers-only' ? 'offer' : 'deal', price };
  if (action === 'forward') return { kind: 'offer', price };
  return null;
}

/**
 * The make_offer tool. Offers need a verified phone, so one buyer has one negotiation per car whatever device they
 * use, on the terms they started with. The floor is handed to the engine and goes nowhere else: the agent gets only the
 * move's wording.
 */
export async function makeOfferService({ listing, conversation, input }: AgentToolServiceParams<MakeOfferInputType>): Promise<ServiceResult<AgentToolOutput>> {
  const wrongCurrency = checkCurrency(input.currency, listing.currency, conversation.messages);
  if (wrongCurrency) return ok(wrongCurrency);
  if (!conversation.buyer) {
    await conversationRepository.requestVerification(conversation._id);
    return ok({
      result: 'needs_verification',
      next:
        'Before any offer the buyer verifies their phone number (Telegram or SMS, under the chat). The seller gets the number ' +
        "only if a deal is agreed. Ask them to verify, and say only that you'll check the offer after that: it isn't known yet whether " +
        'it can be passed on. Once they have, call make_offer with the amount they already named; ' +
        "don't ask them to repeat it.",
    });
  }

  const negotiation = await negotiationRepository.findOrStart(listing, conversation.buyer.phone);
  if (negotiation.dealId) {
    const deal = await dealRepository.findById(negotiation.dealId);
    return ok(dealStatusOutput(deal?.status ?? 'sent'));
  }
  const { data: terms } = await getBuyerTermsService({ listing, negotiation });
  if ('error' in terms) return { data: terms, status: 500 };
  if (terms.currency !== listing.currency) return ok(CHANGED_MEANWHILE);
  if (negotiation.outcome) {
    const price = formatPrice(negotiation.outcome.price, terms.currency);
    return ok(outcomeKind(negotiation.outcome, listing.dealType) === 'deal'
      ? { result: 'agreed', price, next: `${price} is already agreed. Agree a viewing time, then call propose_deal.` }
      : {
        result: 'offer_to_pass_on', price,
        next: `The buyer's own offer of ${price} is ready to pass on; a new offer changes nothing. Agree a viewing time, then call propose_deal.`,
      });
  }

  const move = nextMove({ askingPrice: terms.askingPrice, floorPrice: terms.floorPrice, style: listing.style }, negotiation.state, input.amount);
  const saved = await negotiationRepository.save(negotiation, move.state, toOutcome(move, listing.dealType));
  if (!saved) return ok({ result: 'try_again', next: 'This buyer was negotiating on another device just now. Call make_offer again with the same amount.' });
  return ok(describeMove(move, { askingPrice: terms.askingPrice, currency: terms.currency, dealType: listing.dealType }));
}
