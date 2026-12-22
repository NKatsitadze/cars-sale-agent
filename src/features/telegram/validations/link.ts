import { z } from 'zod';

import { TELEGRAM_LINK_TOKEN_PATTERN } from '@/features/telegram/constants/telegram';

export const CreateTelegramLinkInputSchema = z.object({ purpose: z.enum(['seller-sign-in', 'buyer-phone']) });

export type CreateTelegramLinkInputType = z.infer<typeof CreateTelegramLinkInputSchema>;

export const TelegramLinkParamsSchema = z.object({ token: z.string().regex(TELEGRAM_LINK_TOKEN_PATTERN) });
