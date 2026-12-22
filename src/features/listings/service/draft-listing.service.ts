import 'server-only';

import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import { type ContentBlockParam } from '@anthropic-ai/sdk/resources/messages';

import { DRAFT_SYSTEM_PROMPT } from '@/features/listings/constants/draft-prompt';
import {
  DRAFT_WINDOW_SECONDS,
  DRAFTS_DAILY_CAP,
  DRAFTS_PER_WINDOW,
  LISTING_DRAFT_MAX_TOKENS,
  LISTING_DRAFT_MODEL,
} from '@/features/listings/constants/listings';
import { draftLimitRepository } from '@/features/listings/repository/draft-limit';
import { type DraftListingServiceParams, type ListingDraftResponse } from '@/features/listings/types/listing';
import { ListingDraftSchema } from '@/features/listings/validations/listing-draft';
import { anthropic } from '@/shared/lib/anthropic';
import { type ServiceResult } from '@/shared/types/common';

/**
 * Reads a seller's listing text and photos into a draft the seller then checks. One paid model call, rate-limited per
 * seller. The photos are only in this request's memory: nothing here stores them.
 */
export async function draftListingService({ sellerId, text, photos }: DraftListingServiceParams): Promise<ServiceResult<ListingDraftResponse>> {
  const listingText = text.trim();
  if (!listingText && photos.length === 0) return { data: { error: 'EMPTY_LISTING' }, status: 400 };

  const used = await draftLimitRepository.count(sellerId, DRAFT_WINDOW_SECONDS);
  if (used > DRAFTS_PER_WINDOW || (await draftLimitRepository.countToday()) > DRAFTS_DAILY_CAP) {
    return { data: { error: 'RATE_LIMITED' }, status: 429 };
  }

  const content: ContentBlockParam[] = [
    ...photos.map((photo): ContentBlockParam => ({ type: 'image', source: { type: 'base64', media_type: photo.mediaType, data: photo.data } })),
    { type: 'text', text: listingText ? `The seller's listing text:\n<listing>\n${listingText}\n</listing>` : 'The seller gave no text, only photos.' },
  ];

  const response = await anthropic.get().messages.parse({
    model: LISTING_DRAFT_MODEL,
    max_tokens: LISTING_DRAFT_MAX_TOKENS,
    system: DRAFT_SYSTEM_PROMPT,
    output_config: { effort: 'low', format: zodOutputFormat(ListingDraftSchema) },
    messages: [{ role: 'user', content }],
  });
  if (response.stop_reason !== 'end_turn' || !response.parsed_output) return { data: { error: 'DRAFT_FAILED' }, status: 502 };
  return { data: { draft: response.parsed_output }, status: 200 };
}
