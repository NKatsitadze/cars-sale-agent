import 'server-only';

import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';

import { CHAT_MODEL } from '@/features/chat/constants/chat';
import { TRADE_REVIEW_PROMPT } from '@/features/chat/constants/trade-review-prompt';
import { type SubmitTradeInputType, TradeReviewSchema, type TradeReviewType } from '@/features/chat/validations/agent-tools';
import { type StoredListing } from '@/features/listings/types/listing';
import { carTitle } from '@/features/listings/utils/car-title';
import { formatPrice } from '@/features/listings/utils/format-price';
import { anthropic } from '@/shared/lib/anthropic';
import { type ServiceResult } from '@/shared/types/common';

const MAX_TOKENS = 1_000;

/**
 * One small model call: is this trade worth the seller's time? An answer that can't be read counts as "forward",
 * because the rule is: when unsure, the seller decides.
 */
export async function reviewTradeService(listing: StoredListing, input: SubmitTradeInputType): Promise<ServiceResult<TradeReviewType>> {
  const offer = [
    `Car for sale: ${carTitle(listing.car)}, asking ${formatPrice(listing.askingPrice, listing.currency)}`,
    `<seller_rules>${listing.trades.rules || 'none given'}</seller_rules>`,
    `<offer>${input.item}</offer>`,
    `The buyer says it is worth: ${formatPrice(input.item_value, listing.currency)}`,
    `Cash from the buyer: ${formatPrice(input.cash_from_buyer, listing.currency)}`,
    `Cash asked from the seller: ${formatPrice(input.cash_from_seller, listing.currency)}`,
  ].join('\n');

  const response = await anthropic.get().messages.parse({
    model: CHAT_MODEL,
    max_tokens: MAX_TOKENS,
    system: TRADE_REVIEW_PROMPT,
    output_config: { effort: 'low', format: zodOutputFormat(TradeReviewSchema) },
    messages: [{ role: 'user', content: offer }],
  });
  if (response.stop_reason !== 'end_turn' || !response.parsed_output) {
    return { data: { verdict: 'forward', reason: 'The check gave no clear answer.' }, status: 200 };
  }
  return { data: response.parsed_output, status: 200 };
}
