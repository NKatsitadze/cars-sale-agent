import 'server-only';

import { conversationRepository } from '@/features/chat/repository/conversation';
import { type AgentToolOutput, type AgentToolServiceParams } from '@/features/chat/types/chat';
import { checkCurrency } from '@/features/chat/utils/check-currency';
import { dealStatusOutput } from '@/features/chat/utils/deal-status-output';
import { describeMove } from '@/features/chat/utils/describe-move';
import { type MakeOfferInputType } from '@/features/chat/validations/agent-tools';
import { dealRepository } from '@/features/deals/repository/deal';
import { listingFloorRepository } from '@/features/listings/repository/listing-floor';
import { type StoredListing } from '@/features/listings/types/listing';
import { formatPrice } from '@/features/listings/utils/format-price';
import { negotiationRepository } from '@/features/negotiation/repository/negotiation';
import { type NegotiationMove } from '@/features/negotiation/types/negotiation';
import { type NegotiationOutcome } from '@/features/negotiation/types/negotiation-record';
import { nextMove } from '@/features/negotiation/utils/next-move';
import { type ServiceResult } from '@/shared/types/common';

const ok = (output: AgentToolOutput) => ({ data: output, status: 200 });

/** What gets sent to the seller if the buyer goes ahead: an agreed price, or an offer for the seller to decide on. */
function toOutcome({ action, price }: NegotiationMove, dealType: StoredListing['dealType']): NegotiationOutcome | null {
  if (action === 'accept') return { kind: dealType === 'offers-only' ? 'offer' : 'deal', price };
  if (action === 'forward') return { kind: 'offer', price };
  return null;
}

/**
 * The make_offer tool. Offers need a verified phone, so one buyer has one negotiation per car whatever device they
 * use. The floor is read here, handed to the engine, and goes nowhere else: the agent gets only the move's wording.
 */
export async function makeOfferService({ listing, conversation, input }: AgentToolServiceParams<MakeOfferInputType>): Promise<ServiceResult<AgentToolOutput>> {
  const wrongCurrency = checkCurrency(input.currency, listing.currency);
  if (wrongCurrency) return ok(wrongCurrency);
  if (!conversation.buyer) {
    await conversationRepository.requestVerification(conversation._id);
    return ok({
      result: 'needs_verification',
      next:
        'Before any offer the buyer verifies their phone number (Telegram or SMS, under the chat). The seller gets the number ' +
        'only if a deal is agreed. Ask them to verify. Once they have, call make_offer with the amount they already named; ' +
        "don't ask them to repeat it.",
    });
  }

  const negotiation = await negotiationRepository.findOrStart(listing._id, conversation.buyer.phone, listing.askingPrice);
  if (negotiation.dealId) {
    const deal = await dealRepository.findById(negotiation.dealId);
    return ok(dealStatusOutput(deal?.status ?? 'sent'));
  }
  if (negotiation.outcome) {
    const price = formatPrice(negotiation.outcome.price, listing.currency);
    return ok(negotiation.outcome.kind === 'deal'
      ? { result: 'agreed', price, next: `${price} is already agreed. Agree a viewing time, then call propose_deal.` }
      : {
        result: 'offer_to_pass_on', price,
        next: `The buyer's own offer of ${price} is ready to pass on; a new offer changes nothing. Agree a viewing time, then call propose_deal.`,
      });
  }

  const floorPrice = await listingFloorRepository.findFloor(listing._id);
  if (floorPrice === null) throw new Error(`Listing ${listing._id.toString()} has no floor`);
  const move = nextMove({ askingPrice: listing.askingPrice, floorPrice, style: listing.style }, negotiation.state, input.amount);
  const saved = await negotiationRepository.save(negotiation, move.state, toOutcome(move, listing.dealType));
  if (!saved) return ok({ result: 'try_again', next: 'This buyer was negotiating on another device just now. Call make_offer again with the same amount.' });
  return ok(describeMove(move, listing));
}
