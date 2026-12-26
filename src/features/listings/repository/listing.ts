import 'server-only';

import { type ObjectId } from 'mongodb';

import { type ListingDocument, type ListingStatus, type StoredListing } from '@/features/listings/types/listing';
import { mongo } from '@/shared/lib/mongo';

const listings = () => mongo.getCollection<ListingDocument>('listings');

/** Seller-facing queries are scoped by `sellerId`, so one seller can never read or change another's car. */
export const listingRepository = {
  async create(listing: ListingDocument): Promise<ObjectId> {
    const { insertedId } = await (await listings()).insertOne(listing);
    return insertedId;
  },

  async findForSeller(listingId: ObjectId, sellerId: ObjectId): Promise<StoredListing | null> {
    return (await listings()).findOne({ _id: listingId, sellerId });
  },

  /** The buyer page and chat look a car up by its public slug. */
  async findBySlug(slug: string): Promise<StoredListing | null> {
    return (await listings()).findOne({ slug });
  },

  async listForSeller(sellerId: ObjectId): Promise<StoredListing[]> {
    return (await listings()).find({ sellerId }).sort({ createdAt: -1 }).limit(50).toArray();
  },

  async findById(listingId: ObjectId): Promise<StoredListing | null> {
    return (await listings()).findOne({ _id: listingId });
  },

  /** Changes the status and clears any open check-in. Back to active also counts as the seller confirming the facts. */
  async setStatus(listingId: ObjectId, status: ListingStatus): Promise<void> {
    const now = new Date();
    const confirmed = status === 'active' ? { confirmedAt: now } : {};
    await (await listings()).updateOne({ _id: listingId }, { $set: { status, checkInSentAt: null, updatedAt: now, ...confirmed } });
  },

  /**
   * Saves an edit in one step, only if the car is still at `revision` and not sold (false otherwise). The status stays as it
   * is, and saving counts as the seller confirming the facts.
   */
  async update(listingId: ObjectId, sellerId: ObjectId, revision: number, fields: Partial<ListingDocument>): Promise<boolean> {
    const now = new Date();
    const { matchedCount } = await (await listings()).updateOne(
      { _id: listingId, sellerId, status: { $ne: 'sold' }, revision: revision || { $exists: false } },
      { $set: { ...fields, revision: revision + 1, confirmedAt: now, checkInSentAt: null, updatedAt: now } },
    );
    return matchedCount === 1;
  },

  /** "Still for sale": the facts are confirmed again (buyers see the new date) and the check-in is answered. */
  async confirm(listingId: ObjectId): Promise<void> {
    const now = new Date();
    await (await listings()).updateOne({ _id: listingId }, { $set: { confirmedAt: now, checkInSentAt: null, updatedAt: now } });
  },

  /** Active cars not confirmed since `before` and with no check-in waiting: time to ask "still for sale?". */
  async findDueForCheckIn(before: Date, limit: number): Promise<StoredListing[]> {
    return (await listings()).find({ status: 'active', confirmedAt: { $lte: before }, checkInSentAt: null }).limit(limit).toArray();
  },

  /** Active cars whose check-in went out before `before` and was never answered. */
  async findUnansweredCheckIns(before: Date, limit: number): Promise<StoredListing[]> {
    return (await listings()).find({ status: 'active', checkInSentAt: { $lte: before } }).limit(limit).toArray();
  },

  async markCheckInSent(listingId: ObjectId, at: Date): Promise<void> {
    await (await listings()).updateOne({ _id: listingId }, { $set: { checkInSentAt: at } });
  },

  async delete(listingId: ObjectId): Promise<void> {
    await (await listings()).deleteOne({ _id: listingId });
  },

  async ensureIndexes(): Promise<void> {
    const collection = await listings();
    await Promise.all([collection.createIndex({ slug: 1 }, { unique: true }), collection.createIndex({ sellerId: 1, createdAt: -1 })]);
  },
};
