import 'server-only';

import { type ObjectId } from 'mongodb';

import { type ListingFloorDocument, type ListingTermsVersion } from '@/features/listings/types/listing';
import { mongo } from '@/shared/lib/mongo';

const floors = () => mongo.getCollection<ListingFloorDocument>('listing_floors');

/** The only place minimum prices are read or written. Only the negotiation engine's caller may read them. */
export const listingFloorRepository = {
  async create(floor: ListingFloorDocument): Promise<void> {
    await (await floors()).insertOne(floor);
  },

  /** For the negotiation engine's callers and the owner's edit page only. It must never reach a prompt, a buyer or a log. */
  async find(listingId: ObjectId): Promise<ListingFloorDocument | null> {
    return (await floors()).findOne({ listingId });
  },

  /**
   * Adds a version of the price terms. The first time, the original terms are written down with it and the old single
   * field goes away. Buyers see nothing until the listing points at the new version.
   */
  async addTerms(listingId: ObjectId, original: ListingTermsVersion, next: ListingTermsVersion): Promise<void> {
    const collection = await floors();
    const updatedAt = new Date();
    const first = await collection.updateOne(
      { listingId, terms: { $exists: false } },
      { $set: { terms: [original, next], updatedAt }, $unset: { floorPrice: '' } },
    );
    if (first.matchedCount === 1) return;
    await collection.updateOne({ listingId }, { $push: { terms: next }, $set: { updatedAt } });
  },

  async removeTerms(listingId: ObjectId, termsId: string): Promise<void> {
    await (await floors()).updateOne({ listingId }, { $pull: { terms: { id: termsId } } });
  },

  async delete(listingId: ObjectId): Promise<void> {
    await (await floors()).deleteOne({ listingId });
  },

  async ensureIndexes(): Promise<void> {
    await (await floors()).createIndex({ listingId: 1 }, { unique: true });
  },
};
