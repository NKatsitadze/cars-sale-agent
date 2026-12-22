import { type WithId } from 'mongodb';

export type UserRole = 'user' | 'admin';

/** Shape stored in the `users` collection. Sellers sign in with Telegram, so there is no email or password. */
export type UserDocument = {
  name: string;
  telegramUserId: number;
  /** Where the bot sends this seller's deals. */
  telegramChatId: number;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
};

export type StoredUser = WithId<UserDocument>;

/** Public user shape — safe to send to the client and keep in the session. */
export type User = {
  id: string;
  name: string;
  role: UserRole;
};

export type UpsertTelegramUserParams = { telegramUserId: number; telegramChatId: number; name: string };
