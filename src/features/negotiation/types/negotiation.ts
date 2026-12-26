/** How hard the seller wants the agent to hold the price. */
export type NegotiationStyle = 'firm' | 'normal' | 'eager';

/** The seller's limits. The floor never leaves the negotiation feature: not in prompts, tool results or logs. */
export type NegotiationLimits = {
  askingPrice: number;
  floorPrice: number;
  style: NegotiationStyle;
};

export type NegotiationStatus = 'open' | 'final' | 'accepted' | 'forwarded' | 'ended';

/** One buyer's negotiation on one listing. Stored per verified buyer, so starting over continues the same state. */
export type NegotiationState = {
  /** The seller's current price: the only seller price the agent may show. */
  currentPrice: number;
  lastBuyerOffer: number | null;
  offersMade: number;
  /** Times in a row the buyer named no more than before. Missing on older records. */
  repeats?: number;
  status: NegotiationStatus;
};

/**
 * - `hold`: the price stays. The agent holds it and asks why the buyer thinks it should be lower.
 * - `counter`: a serious offer that moved up earned one small, fixed step down.
 * - `accept`: a deal at `price`; it goes to the seller, who decides.
 * - `forward`: the buyer's last offer is acceptable to the seller but below the agent's price. The agent doesn't
 *   agree; it passes the offer (`price` = the buyer's own offer) to the seller as an offer.
 * - `final`: the offer limit is reached, or the buyer keeps repeating an amount; `price` stays, and one more offer is heard.
 * - `end`: a higher but still unacceptable offer after `final`.
 * - `suspicious`: far above the asking price (overpayment-scam pattern). Never forwarded to the seller.
 */
export type NegotiationAction = 'hold' | 'counter' | 'accept' | 'forward' | 'final' | 'end' | 'suspicious';

/** What the agent gets back: an action and the one price it may say. Never the floor. */
export type NegotiationMove = {
  action: NegotiationAction;
  price: number;
  state: NegotiationState;
};
