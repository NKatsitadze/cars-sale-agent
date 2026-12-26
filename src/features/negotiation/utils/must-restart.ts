import { type ListingTerms } from '@/features/listings/types/listing';
import { type StoredNegotiation } from '@/features/negotiation/types/negotiation-record';

type Price = Pick<ListingTerms, 'askingPrice' | 'currency'>;

/**
 * A buyer keeps the terms they started with when the seller edits the price, except when that would be worse than the
 * public page: it now asks less than this buyer is being asked (or agreed to), or it is in another currency. A
 * negotiation whose deal was sent never restarts.
 */
export function mustRestart(negotiation: Pick<StoredNegotiation, 'dealId' | 'outcome' | 'state'>, terms: Pick<Price, 'currency'>, current: Price): boolean {
  if (negotiation.dealId) return false;
  if (terms.currency !== current.currency) return true;
  return current.askingPrice < (negotiation.outcome?.price ?? negotiation.state.currentPrice);
}
