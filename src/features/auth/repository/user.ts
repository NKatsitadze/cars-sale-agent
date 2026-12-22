import 'server-only';

import { type ObjectId } from 'mongodb';

import { type StoredUser, type UpsertTelegramUserParams, type UserDocument } from '@/features/auth/types/user';
import { mongo } from '@/shared/lib/mongo';

const users = () => mongo.getCollection<UserDocument>('users');

export const userRepository = {
  /** Creates the seller on first sign-in; later sign-ins refresh their name and chat. Returns the stored user. */
  async upsertFromTelegram({ telegramUserId, telegramChatId, name }: UpsertTelegramUserParams): Promise<StoredUser | null> {
    const now = new Date();
    return (await users()).findOneAndUpdate(
      { telegramUserId },
      { $set: { name, telegramChatId, updatedAt: now }, $setOnInsert: { telegramUserId, role: 'user', createdAt: now } },
      { upsert: true, returnDocument: 'after' },
    );
  },

  async findById(userId: ObjectId): Promise<StoredUser | null> {
    return (await users()).findOne({ _id: userId });
  },

  async ensureIndexes(): Promise<void> {
    await (await users()).createIndex({ telegramUserId: 1 }, { unique: true });
  },
};
