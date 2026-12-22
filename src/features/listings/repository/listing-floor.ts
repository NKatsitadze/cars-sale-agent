import 'server-only';

import { type ObjectId } from 'mongodb';

import { type ListingFloorDocument } from '@/features/listings/types/listing';
import { mongo } from '@/shared/lib/mongo';

const floors = () => mongo.getCollection<ListingFloorDocument>('listing_floors');

/** The only place minimum prices are read or written. Only the negotiation engine's caller may read them. */
export const listingFloorRepository = {
  async create(floor: ListingFloorDocument): Promise<void> {
    await (await floors()).insertOne(floor);
  },

  /** For the negotiation engine's caller only. The value must never reach a prompt, a response or a log. */
  async findFloor(listingId: ObjectId): Promise<number | null> {
    const floor = await (await floors()).findOne({ listingId }, { projection: { floorPrice: 1 } });
    return floor?.floorPrice ?? null;
  },

  async delete(listingId: ObjectId): Promise<void> {
    await (await floors()).deleteOne({ listingId });
  },

  async ensureIndexes(): Promise<void> {
    await (await floors()).createIndex({ listingId: 1 }, { unique: true });
  },
};
