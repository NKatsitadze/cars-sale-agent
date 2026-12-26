import { type NegotiationStyle } from '@/features/negotiation/types/negotiation';

/**
 * Offers per buyer and listing, each higher than the one before. The last one is either a deal, an offer passed to the
 * seller, or the price stays and one more is heard.
 */
export const MAX_BUYER_OFFERS = 3;

/** Naming no more than before uses up no offer, but this many times in a row is the buyer's last word: treated like the offer limit. */
export const FIRM_AFTER_REPEATS = 2;

/** Trades a buyer may have refused on one car. A limit, so the item's value can't be raised step by step to find the minimum. */
export const MAX_REFUSED_TRADES = 3;

/** Offers below this share of the asking price never move the price: the agent holds it and asks why. */
export const SERIOUS_SHARE: Record<NegotiationStyle, number> = {
  firm: 0.95,
  normal: 0.9,
  eager: 0.85,
};

/** One step down, as a share of the asking price, earned by a serious offer that moved up. Not tied to the offer. */
export const STEP_SHARE: Record<NegotiationStyle, number> = {
  firm: 0.01,
  normal: 0.02,
  eager: 0.03,
};

/** An offer this close below the current price (as a share of the asking price) is accepted, if it's at or above the floor. */
export const CLOSE_ENOUGH_SHARE = 0.01;

/** Offers above this share of the asking price look like an overpayment scam. */
export const SUSPICIOUS_SHARE = 1.2;

/** Steps are rounded to a size that depends on the asking price, so counters look like real prices. */
export const PRICE_STEPS = [
  { minAskingPrice: 10_000, step: 100 },
  { minAskingPrice: 1_000, step: 10 },
  { minAskingPrice: 0, step: 1 },
] as const;

/** Negotiations (and the buyer's phone in them) are deleted 30 days after the last change. */
export const NEGOTIATION_TTL_SECONDS = 30 * 24 * 60 * 60;
