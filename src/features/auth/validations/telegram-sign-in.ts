import { z } from 'zod';

import { TELEGRAM_LINK_TOKEN_PATTERN } from '@/features/telegram/constants/telegram';

export const TelegramSignInSchema = z.object({ token: z.string().regex(TELEGRAM_LINK_TOKEN_PATTERN) });

export type TelegramSignInType = z.infer<typeof TelegramSignInSchema>;
