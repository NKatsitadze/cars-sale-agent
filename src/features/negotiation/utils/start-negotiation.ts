import { type NegotiationState } from '@/features/negotiation/types/negotiation';

/** A new negotiation starts at the asking price, with no offers yet. */
export function startNegotiation(askingPrice: number): NegotiationState {
  return { currentPrice: askingPrice, lastBuyerOffer: null, offersMade: 0, status: 'open' };
}
