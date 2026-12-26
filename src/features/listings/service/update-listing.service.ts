import 'server-only';

import { randomUUID } from 'node:crypto';

import { ObjectId } from 'mongodb';

import { unansweredQuestionRepository } from '@/features/chat/repository/unanswered-question';
import { ORIGINAL_TERMS_ID } from '@/features/listings/constants/listing-terms';
import { listingRepository } from '@/features/listings/repository/listing';
import { listingFloorRepository } from '@/features/listings/repository/listing-floor';
import { type UpdateListingServiceParams } from '@/features/listings/types/listing';
import { resolveTerms } from '@/features/listings/utils/resolve-terms';
import { sendServerErrorToSentry } from '@/shared/lib/sentry';
import { type ServiceResult } from '@/shared/types/common';

const refuse = (error: string, status: number) => ({ data: { error }, status });

/**
 * Saves a seller's edit of their published car; the link stays the same. A new price, minimum or currency becomes a new
 * version of the terms, written before the listing points at it, so a failure in between changes nothing for anyone and
 * buyers who already negotiate keep theirs. An edit made from an old copy is refused, never merged.
 */
export async function updateListingService({ sellerId, listingId, input }: UpdateListingServiceParams): Promise<ServiceResult<{ updated: true }>> {
  if (!ObjectId.isValid(listingId)) return refuse('NOT_FOUND', 404);
  const scope = [new ObjectId(listingId), new ObjectId(sellerId)] as const;
  const listing = await listingRepository.findForSeller(...scope);
  if (!listing) return refuse('NOT_FOUND', 404);
  if (listing.status === 'sold') return refuse('ALREADY_SOLD', 409);
  if ((listing.revision ?? 0) !== input.revision) return refuse('CHANGED_ELSEWHERE', 409);

  const { floorPrice, revision, facts, ...fields } = input;
  const { askingPrice, currency } = fields;
  const current = resolveTerms(await listingFloorRepository.find(listing._id), listing, listing.termsId);
  if (!current) throw new Error(`Listing ${listingId} has no floor for its current terms`);
  const repriced = current.askingPrice !== askingPrice || current.floorPrice !== floorPrice || current.currency !== currency;
  const newTermsId = repriced ? randomUUID() : null;
  if (newTermsId) {
    // `current` is the original only for a car that was never re-priced; otherwise the original is already written down.
    await listingFloorRepository.addTerms(listing._id, { id: ORIGINAL_TERMS_ID, ...current }, { id: newTermsId, askingPrice, floorPrice, currency });
  }

  const saved = await listingRepository.update(...scope, revision, {
    ...fields, facts: facts.map(({ topic, detail }) => ({ topic, detail })), termsId: newTermsId ?? listing.termsId ?? null,
  });
  if (!saved) {
    if (newTermsId) await listingFloorRepository.removeTerms(listing._id, newTermsId);
    const latest = await listingRepository.findForSeller(...scope);
    if (!latest) return refuse('NOT_FOUND', 404);
    return refuse(latest.status === 'sold' ? 'ALREADY_SOLD' : 'CHANGED_ELSEWHERE', 409);
  }

  const answered = facts.flatMap(({ question }) => question ?? []);
  try {
    if (answered.length) await unansweredQuestionRepository.deleteAnswered(listing._id, answered);
  } catch (error) {
    // The edit is saved: a question that stays on the list is no reason to tell the seller it failed.
    sendServerErrorToSentry(error, { source: 'update-listing' });
  }
  return { data: { updated: true }, status: 200 };
}
