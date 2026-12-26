import {
  CLOSE_ENOUGH_SHARE,
  FIRM_AFTER_REPEATS,
  MAX_BUYER_OFFERS,
  PRICE_STEPS,
  SERIOUS_SHARE,
  STEP_SHARE,
  SUSPICIOUS_SHARE,
} from '@/features/negotiation/constants/negotiation';
import {
  type NegotiationAction,
  type NegotiationLimits,
  type NegotiationMove,
  type NegotiationState,
  type NegotiationStatus,
} from '@/features/negotiation/types/negotiation';

const TERMINAL: Partial<Record<NegotiationStatus, NegotiationAction>> = { accepted: 'accept', forwarded: 'forward', ended: 'end' };

/**
 * The seller's side of a negotiation, decided in code. The model only phrases the result.
 *
 * - A low offer never moves the price: the agent holds it and asks why.
 * - Only a serious offer (a share of the asking price set by the seller's style) that is higher than the buyer's
 *   previous one earns one small step down. The step size is fixed, so lowballing gains nothing.
 * - Never below the floor or the buyer's own offer, never above the asking price.
 * - Naming no more than before uses up no offer. A buyer who keeps doing it is at their limit, like one out of offers.
 * - At the offer limit: an acceptable offer goes to the seller as an offer; otherwise the price stays and one more is heard.
 * - Pure and deterministic: the same inputs always give the same move, so starting over gains nothing.
 */
export function nextMove(limits: NegotiationLimits, state: NegotiationState, offer: number): NegotiationMove {
  assertLimits(limits);
  if (!Number.isFinite(offer) || offer <= 0) throw new RangeError('The offer must be a positive number.');
  const terminal = TERMINAL[state.status];
  if (terminal) return { action: terminal, price: state.currentPrice, state };

  const { askingPrice, floorPrice, style } = limits;
  const offersMade = state.offersMade + 1;
  const counted = { ...state, offersMade };
  const acceptable = offer >= floorPrice;

  if (offer > askingPrice * SUSPICIOUS_SHARE) return close('suspicious', state.currentPrice, counted, 'ended');
  if (acceptable && offer >= state.currentPrice - askingPrice * CLOSE_ENOUGH_SHARE) {
    return close('accept', Math.min(offer, askingPrice), counted, 'accepted');
  }
  const raised = state.lastBuyerOffer === null || offer > state.lastBuyerOffer;
  if (!raised) return repeated(state, offer, acceptable);
  if (state.status === 'final') {
    return acceptable ? close('forward', offer, counted, 'forwarded') : close('end', state.currentPrice, counted, 'ended');
  }

  const serious = offer >= askingPrice * SERIOUS_SHARE[style];
  const price = serious ? stepDown(limits, state.currentPrice) : state.currentPrice;
  if (acceptable && offer >= price) return close('accept', Math.min(offer, askingPrice), counted, 'accepted');

  const next = { currentPrice: price, lastBuyerOffer: offer, offersMade };
  if (offersMade >= MAX_BUYER_OFFERS) {
    if (acceptable) return { action: 'forward', price: offer, state: { ...next, status: 'forwarded' } };
    return { action: 'final', price, state: { ...next, status: 'final' } };
  }
  return { action: price < state.currentPrice ? 'counter' : 'hold', price, state: { ...next, status: 'open' } };
}

/** No more than the buyer already offered: free, so nobody loses their offers by insisting. Nothing here depends on the floor until the last word. */
function repeated(state: NegotiationState, offer: number, acceptable: boolean): NegotiationMove {
  const { currentPrice, status } = state;
  if (status === 'final') return { action: 'final', price: currentPrice, state };
  const repeats = (state.repeats ?? 0) + 1;
  if (repeats < FIRM_AFTER_REPEATS) return { action: 'hold', price: currentPrice, state: { ...state, repeats } };
  if (acceptable) return close('forward', offer, { ...state, repeats }, 'forwarded');
  return { action: 'final', price: currentPrice, state: { ...state, repeats, status: 'final' } };
}

function close(action: NegotiationAction, price: number, state: NegotiationState, status: NegotiationStatus): NegotiationMove {
  return { action, price, state: { ...state, currentPrice: action === 'forward' ? state.currentPrice : price, status } };
}

/** One fixed step down (rounded to a real-looking price), never below the floor. */
function stepDown({ askingPrice, floorPrice, style }: NegotiationLimits, currentPrice: number): number {
  const priceStep = PRICE_STEPS.find((entry) => askingPrice >= entry.minAskingPrice)?.step ?? 1;
  const step = Math.max(priceStep, Math.round((askingPrice * STEP_SHARE[style]) / priceStep) * priceStep);
  return Math.max(floorPrice, currentPrice - step);
}

function assertLimits({ askingPrice, floorPrice }: NegotiationLimits): void {
  if (!Number.isFinite(askingPrice) || !Number.isFinite(floorPrice) || floorPrice <= 0 || floorPrice > askingPrice) {
    throw new RangeError('Limits need 0 < floor price <= asking price.');
  }
}
