import { type ObjectId, type WithId } from 'mongodb';

import { type NegotiationState } from '@/features/negotiation/types/negotiation';

/**
 * `deal`: a price agreed subject to the viewing. `offer`: the buyer's offer, passed on for the seller to decide.
 * `trade`: an item (plus any cash) offered for the car, checked before it reaches the seller.
 */
export type DealKind = 'deal' | 'offer' | 'trade';

/** What a negotiation ended with, ready to send to the seller. The price was decided by the engine, never by the model. */
export type NegotiationOutcome = { kind: Exclude<DealKind, 'trade'>; price: number };

/**
 * One verified buyer's negotiation on one car, keyed by their phone number. Every chat of that buyer (another
 * device, cleared cookies) continues this same record, so starting over gains nothing.
 */
export type NegotiationDocument = {
  listingId: ObjectId;
  phone: string;
  state: NegotiationState;
  outcome: NegotiationOutcome | null;
  /** Set once, when the deal or offer is sent to the seller. */
  dealId: ObjectId | null;
  /** Trades refused so far (missing on older records and before the first one). */
  refusedTrades?: number;
  createdAt: Date;
  updatedAt: Date;
};

export type StoredNegotiation = WithId<NegotiationDocument>;
