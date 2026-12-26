import { type AgentToolOutput } from '@/features/chat/types/chat';
import { type PublicListing } from '@/features/listings/types/listing';
import { formatPrice } from '@/features/listings/utils/format-price';
import { MAX_BUYER_OFFERS } from '@/features/negotiation/constants/negotiation';
import { type NegotiationMove } from '@/features/negotiation/types/negotiation';

type Terms = Pick<PublicListing, 'askingPrice' | 'currency' | 'dealType'>;

const NEXT_STEPS = 'Check that the buyer accepts the known flaws, agree a viewing time, then call propose_deal.';

/** Passing an offer on says nothing about what else would have worked: no "we can't go lower than this". */
const NO_LIMIT_HINT = "Don't say whether a lower offer would work or where the seller's limit is.";

/**
 * Turns the engine's move into what the agent reads: a result, the one price it may say, and what to do next.
 * Written in code, so the model never has to work out a number. There is no floor to leak: the move doesn't hold it.
 */
export function describeMove({ action, price: movePrice, state }: NegotiationMove, terms: Terms): AgentToolOutput {
  const price = formatPrice(movePrice, terms.currency);
  // One more than the limit: after it, a last offer is still heard.
  const offersLeft = MAX_BUYER_OFFERS + 1 - state.offersMade;
  switch (action) {
    case 'hold':
      return {
        result: 'price_holds', price, offers_left: offersLeft,
        next: state.repeats
          ? `The price stays ${price}. This is no more than the buyer already offered, so it used up none of their offers. ` +
            'If they name it once more or say it is all they have, call make_offer again with it: the answer can be different.'
          : `The price stays ${price}. Ask what makes the buyer think it is worth less.`,
      };
    case 'counter':
      return terms.dealType === 'offers-only'
        ? {
          result: 'counter', price, offers_left: offersLeft,
          next: `Suggest the buyer offer ${price}: offers at that level go to the seller, who decides. You can't agree a price.`,
        }
        : {
          result: 'counter', price, offers_left: offersLeft,
          next: `The seller comes down to ${price}. Offer this price, without saying whether it could go lower.`,
        };
    case 'accept':
      return terms.dealType === 'offers-only'
        ? {
          result: 'offer_to_pass_on', price,
          next: `You can't agree a price; the seller gets this offer of ${price} and decides. ${NO_LIMIT_HINT} ${NEXT_STEPS}`,
        }
        : { result: 'agreed', price, next: `${price} is agreed, subject to the viewing. ${NEXT_STEPS}` };
    case 'forward':
      return {
        result: 'offer_to_pass_on', price,
        next: `You can't agree to ${price}, but you can pass it on as an offer; the seller decides. ${NO_LIMIT_HINT} ${NEXT_STEPS}`,
      };
    case 'final':
      return {
        // Not "best and final": an acceptable next offer still goes to the seller, so those words would turn out untrue.
        result: 'price_stays', price, offers_left: 1,
        next:
          `The price stays ${price}; you can't agree to less. Tell the buyer clearly that they can take it or make one last offer. ` +
          'If they name another amount, call make_offer.',
      };
    case 'end':
      return { result: 'no_deal', price, next: 'There is no deal at that price and the negotiation is closed. Thank the buyer politely.' };
    case 'suspicious': {
      const asking = formatPrice(terms.askingPrice, terms.currency);
      const next = `Far above the asking price, a common scam pattern. Don't accept. The price is ${asking}; no payment happens before the viewing.`;
      return { result: 'suspicious_offer', price: asking, next };
    }
  }
}
