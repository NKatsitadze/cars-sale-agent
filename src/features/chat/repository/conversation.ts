import 'server-only';

import { type MessageParam } from '@anthropic-ai/sdk/resources/messages';
import { type ObjectId } from 'mongodb';

import { CONVERSATION_TTL_SECONDS } from '@/features/chat/constants/chat';
import { type ChatBuyer, type ConversationDocument, type EndReason, type StoredConversation } from '@/features/chat/types/chat';
import { type DealStatus } from '@/features/deals/types/deal';
import { mongo } from '@/shared/lib/mongo';

const conversations = () => mongo.getCollection<ConversationDocument>('conversations');

const set = async (conversationId: ObjectId, fields: Partial<ConversationDocument>) => {
  await (await conversations()).updateOne({ _id: conversationId }, { $set: fields });
};

/** One chat per buyer device and car. Messages are only ever appended, never edited. */
export const conversationRepository = {
  async findForDevice(listingId: ObjectId, deviceId: string): Promise<StoredConversation | null> {
    return (await conversations()).findOne({ listingId, deviceId });
  },

  async findById(conversationId: ObjectId): Promise<StoredConversation | null> {
    return (await conversations()).findOne({ _id: conversationId });
  },

  /** The device's chat about this car; a new one freezes the car's current facts as its fact sheet. */
  async findOrCreate(listingId: ObjectId, deviceId: string, factSheet: string): Promise<StoredConversation> {
    const now = new Date();
    const fresh = {
      listingId, deviceId, factSheet, messages: [], buyerMessages: 0, buyer: null, verificationRequested: false,
      dealStatus: null, status: 'open' as const, endReason: null, createdAt: now, lastActivityAt: now,
    };
    const stored = await (await conversations()).findOneAndUpdate(
      { listingId, deviceId },
      { $setOnInsert: fresh },
      { upsert: true, returnDocument: 'after' },
    );
    if (!stored) throw new Error('Conversation upsert returned nothing');
    return stored;
  },

  /** `factSheet` replaces the chat's facts in the same step as the message that carries the note about it. */
  async append(conversationId: ObjectId, messages: MessageParam[], { fromBuyer, factSheet }: { fromBuyer: boolean; factSheet?: string }): Promise<void> {
    await (await conversations()).updateOne(
      { _id: conversationId },
      {
        $push: { messages: { $each: messages } },
        $inc: { buyerMessages: fromBuyer ? 1 : 0 },
        $set: { lastActivityAt: new Date(), ...(factSheet && { factSheet }) },
      },
    );
  },

  async requestVerification(conversationId: ObjectId): Promise<void> {
    await set(conversationId, { verificationRequested: true });
  },

  async setBuyer(conversationId: ObjectId, buyer: ChatBuyer): Promise<void> {
    await set(conversationId, { buyer });
  },

  async setDealStatus(conversationId: ObjectId, dealStatus: DealStatus): Promise<void> {
    await set(conversationId, { dealStatus });
  },

  async end(conversationId: ObjectId, endReason: EndReason): Promise<void> {
    await set(conversationId, { status: 'ended', endReason });
  },

  async deleteForListing(listingId: ObjectId): Promise<void> {
    await (await conversations()).deleteMany({ listingId });
  },

  async ensureIndexes(): Promise<void> {
    const collection = await conversations();
    await Promise.all([
      collection.createIndex({ listingId: 1, deviceId: 1 }, { unique: true }),
      collection.createIndex({ lastActivityAt: 1 }, { expireAfterSeconds: CONVERSATION_TTL_SECONDS }),
    ]);
  },
};
