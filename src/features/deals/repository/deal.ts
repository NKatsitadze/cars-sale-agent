import 'server-only';

import { type ObjectId } from 'mongodb';

import { type DealDocument, type DealStatus, type StoredDeal } from '@/features/deals/types/deal';
import { mongo } from '@/shared/lib/mongo';

const deals = () => mongo.getCollection<DealDocument>('deals');

/** Deals open for a decision: waiting for the seller, or being talked through. */
export const OPEN_DEAL_STATUSES: DealStatus[] = ['sent', 'in-progress'];

export const dealRepository = {
  async create(deal: DealDocument): Promise<ObjectId> {
    const { insertedId } = await (await deals()).insertOne(deal);
    return insertedId;
  },

  async delete(dealId: ObjectId): Promise<void> {
    await (await deals()).deleteOne({ _id: dealId });
  },

  async findById(dealId: ObjectId): Promise<StoredDeal | null> {
    return (await deals()).findOne({ _id: dealId });
  },

  async setSellerMessage(dealId: ObjectId, sellerMessageId: number): Promise<void> {
    await (await deals()).updateOne({ _id: dealId }, { $set: { sellerMessageId } });
  },

  /** Moves a deal on only if it is still in one of `from`, so two taps (or a tap and the expiry) can't both win. */
  async transition(dealId: ObjectId, from: DealStatus[], to: DealStatus): Promise<StoredDeal | null> {
    return (await deals()).findOneAndUpdate(
      { _id: dealId, status: { $in: from } },
      { $set: { status: to, updatedAt: new Date() } },
      { returnDocument: 'after' },
    );
  },

  async findExpired(now: Date, limit: number): Promise<StoredDeal[]> {
    return (await deals()).find({ status: 'sent', expiresAt: { $lte: now } }).limit(limit).toArray();
  },

  async findOpenForListing(listingId: ObjectId): Promise<StoredDeal[]> {
    return (await deals()).find({ listingId, status: { $in: OPEN_DEAL_STATUSES } }).toArray();
  },

  async listForListing(listingId: ObjectId): Promise<StoredDeal[]> {
    return (await deals()).find({ listingId }).sort({ createdAt: -1 }).limit(50).toArray();
  },

  async ensureIndexes(): Promise<void> {
    const collection = await deals();
    await Promise.all([collection.createIndex({ listingId: 1, createdAt: -1 }), collection.createIndex({ status: 1, expiresAt: 1 })]);
  },
};
