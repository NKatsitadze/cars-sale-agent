import { z } from 'zod';

import { MAX_PRICE } from '@/features/listings/constants/listing-options';

/** Tool inputs come from the model: checked again here, whatever the tool schema promised. */
export const MakeOfferInputSchema = z.object({ amount: z.number().int().positive().max(MAX_PRICE) });

export const ProposeDealInputSchema = z.object({ viewing_time: z.string().trim().min(1).max(80) });

export const LogUnansweredInputSchema = z.object({ question: z.string().trim().min(1).max(300) });

export const EndConversationInputSchema = z.object({ reason: z.enum(['abusive', 'scam', 'spam']) });

export type MakeOfferInputType = z.infer<typeof MakeOfferInputSchema>;
export type ProposeDealInputType = z.infer<typeof ProposeDealInputSchema>;
export type LogUnansweredInputType = z.infer<typeof LogUnansweredInputSchema>;
export type EndConversationInputType = z.infer<typeof EndConversationInputSchema>;

export const SubmitTradeInputSchema = z.object({
  item: z.string().trim().min(1).max(300),
  cash_from_buyer: z.number().int().min(0).max(MAX_PRICE),
  cash_from_seller: z.number().int().min(0).max(MAX_PRICE),
  viewing_time: z.string().trim().min(1).max(80),
});

export type SubmitTradeInputType = z.infer<typeof SubmitTradeInputSchema>;

/** What the trade check model returns. */
export const TradeReviewSchema = z.object({
  verdict: z.enum(['forward', 'absurd', 'scam']),
  reason: z.string(),
});

export type TradeReviewType = z.infer<typeof TradeReviewSchema>;
