import { z } from 'zod';

import { MAX_BUYER_MESSAGE_CHARS } from '@/features/chat/constants/chat';
import { TELEGRAM_LINK_TOKEN_PATTERN } from '@/features/telegram/constants/telegram';

export const SlugParamsSchema = z.object({ slug: z.string().regex(/^[23456789abcdefghjkmnpqrstuvwxyz]{10}$/) });

export const ChatMessageInputSchema = z.object({
  message: z.string().trim().min(1, 'Write a message').max(MAX_BUYER_MESSAGE_CHARS, `At most ${MAX_BUYER_MESSAGE_CHARS} characters`),
});

export const VerifyBuyerInputSchema = z.object({ token: z.string().regex(TELEGRAM_LINK_TOKEN_PATTERN) });

export const SendSmsCodeInputSchema = z.object({ phone: z.string().trim().min(9).max(25) });

export const VerifySmsCodeInputSchema = z.object({ code: z.string().regex(/^\d{6}$/, 'Enter the 6-digit code') });

export type ChatMessageInputType = z.infer<typeof ChatMessageInputSchema>;
