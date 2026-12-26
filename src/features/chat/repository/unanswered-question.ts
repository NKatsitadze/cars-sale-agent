import 'server-only';

import { type ObjectId } from 'mongodb';

import { CONVERSATION_TTL_SECONDS } from '@/features/chat/constants/chat';
import { mongo } from '@/shared/lib/mongo';

type UnansweredQuestionDocument = { listingId: ObjectId; question: string; createdAt: Date };

const questions = () => mongo.getCollection<UnansweredQuestionDocument>('unanswered_questions');

/** Questions the listing couldn't answer, for the seller's dashboard. Buyer-written, so they expire like chats. */
export const unansweredQuestionRepository = {
  async add(listingId: ObjectId, question: string): Promise<void> {
    await (await questions()).insertOne({ listingId, question, createdAt: new Date() });
  },

  async listForListing(listingId: ObjectId): Promise<string[]> {
    const rows = await (await questions()).find({ listingId }, { projection: { question: 1 } }).sort({ createdAt: -1 }).limit(30).toArray();
    return [...new Set(rows.map((row) => row.question))];
  },

  /** Distinct unanswered questions per car, for the seller's list: listing id (hex) → count. */
  async countByListing(listingIds: ObjectId[]): Promise<Record<string, number>> {
    const rows = await (await questions())
      .aggregate<{ _id: ObjectId; count: number }>([
        { $match: { listingId: { $in: listingIds } } },
        { $group: { _id: '$listingId', questions: { $addToSet: '$question' } } },
        { $project: { count: { $size: '$questions' } } },
      ])
      .toArray();
    return Object.fromEntries(rows.map((row) => [row._id.toHexString(), row.count]));
  },

  /** The seller answered these: every buyer's copy of the same question goes. */
  async deleteAnswered(listingId: ObjectId, answered: string[]): Promise<void> {
    await (await questions()).deleteMany({ listingId, question: { $in: answered } });
  },

  async deleteForListing(listingId: ObjectId): Promise<void> {
    await (await questions()).deleteMany({ listingId });
  },

  async ensureIndexes(): Promise<void> {
    const collection = await questions();
    await Promise.all([
      collection.createIndex({ listingId: 1, createdAt: -1 }),
      collection.createIndex({ createdAt: 1 }, { expireAfterSeconds: CONVERSATION_TTL_SECONDS }),
    ]);
  },
};
