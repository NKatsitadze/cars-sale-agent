import { z } from 'zod';

const UserSchema = z.object({ id: z.number().int(), first_name: z.string().default('') });

const MessageSchema = z.object({
  message_id: z.number().int(),
  chat: z.object({ id: z.number().int(), type: z.string() }),
  from: UserSchema.optional(),
  text: z.string().optional(),
  contact: z.object({ phone_number: z.string().min(1), user_id: z.number().int().optional() }).optional(),
});

/** The parts of a Telegram update the bot uses; everything else is dropped. */
export const TelegramUpdateSchema = z.object({
  update_id: z.number().int(),
  message: MessageSchema.optional(),
  callback_query: z
    .object({ id: z.string(), from: UserSchema, data: z.string().optional(), message: MessageSchema.optional() })
    .optional(),
});

export type TelegramUpdate = z.infer<typeof TelegramUpdateSchema>;

export type TelegramMessage = z.infer<typeof MessageSchema>;
