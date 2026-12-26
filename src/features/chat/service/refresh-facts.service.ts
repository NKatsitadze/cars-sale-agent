import 'server-only';

import { type ListingUpdate, type RefreshFactsServiceParams } from '@/features/chat/types/chat';
import { buildFactSheet } from '@/features/chat/utils/build-fact-sheet';
import { describeListingChanges } from '@/features/chat/utils/describe-listing-changes';
import { toPublicListing } from '@/features/listings/utils/to-public-listing';
import { negotiationRepository } from '@/features/negotiation/repository/negotiation';
import { getBuyerTermsService } from '@/features/negotiation/service/get-buyer-terms.service';
import { mustRestart } from '@/features/negotiation/utils/must-restart';
import { type ServiceResult } from '@/shared/types/common';

/**
 * Before each reply: has the seller edited the car since this chat's fact sheet was written? Gives the new sheet and a note
 * for the agent, or null. A buyer who already negotiates keeps the price they started with, unless the public page now
 * asks less (or in another currency): then their negotiation starts over at the new price.
 */
export async function refreshFactsService({ listing, conversation }: RefreshFactsServiceParams): Promise<ServiceResult<{ update: ListingUpdate | null }>> {
  const facts = toPublicListing(listing);
  const negotiation = conversation.buyer && (await negotiationRepository.find(listing._id, conversation.buyer.phone));
  if (negotiation) {
    const { data: terms } = await getBuyerTermsService({ listing, negotiation });
    if ('error' in terms) return { data: terms, status: 500 };
    if (mustRestart(negotiation, terms, listing)) {
      await negotiationRepository.restart(negotiation, listing);
    } else {
      facts.askingPrice = terms.askingPrice;
      facts.currency = terms.currency;
    }
  }

  const factSheet = buildFactSheet(facts);
  const changes = describeListingChanges(conversation.factSheet, factSheet);
  return { data: { update: changes && { factSheet, ...changes } }, status: 200 };
}
