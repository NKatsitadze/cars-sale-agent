import { type StoredListing } from '@/features/listings/types/listing';
import { type NegotiationOutcome } from '@/features/negotiation/types/negotiation-record';

/** What a settled negotiation may be sent as today: a seller who switched to "only collect offers" gets an offer, never a deal. */
export function outcomeKind(outcome: NegotiationOutcome, dealType: StoredListing['dealType']): NegotiationOutcome['kind'] {
  return dealType === 'offers-only' ? 'offer' : outcome.kind;
}
