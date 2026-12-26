import 'server-only';

import { type ObjectId } from 'mongodb';

import { type StoredListing } from '@/features/listings/types/listing';
import { NEGOTIATION_TTL_SECONDS } from '@/features/negotiation/constants/negotiation';
import { type NegotiationState } from '@/features/negotiation/types/negotiation';
import { type NegotiationDocument, type NegotiationOutcome, type StoredNegotiation } from '@/features/negotiation/types/negotiation-record';
import { startNegotiation } from '@/features/negotiation/utils/start-negotiation';
import { mongo } from '@/shared/lib/mongo';

type StartingPrice = Pick<StoredListing, '_id' | 'askingPrice' | 'termsId'>;

const negotiations = () => mongo.getCollection<NegotiationDocument>('negotiations');

/** Matches the negotiation only as it was read. A missing `termsId` also matches null. */
const unchanged = ({ _id, state, termsId }: StoredNegotiation) => ({
  _id, dealId: null, termsId: termsId ?? null, 'state.offersMade': state.offersMade, 'state.status': state.status,
});

export const negotiationRepository = {
  /** The buyer's negotiation on this car. The first time it starts at the asking price and keeps the car's current terms. */
  async findOrStart({ _id: listingId, askingPrice, termsId }: StartingPrice, phone: string): Promise<StoredNegotiation> {
    const now = new Date();
    const fresh = { state: startNegotiation(askingPrice), outcome: null, dealId: null, termsId: termsId ?? null, createdAt: now };
    const stored = await (await negotiations()).findOneAndUpdate(
      { listingId, phone },
      { $setOnInsert: { listingId, phone, ...fresh }, $set: { updatedAt: now } },
      { upsert: true, returnDocument: 'after' },
    );
    if (!stored) throw new Error('Negotiation upsert returned nothing');
    return stored;
  },

  async find(listingId: ObjectId, phone: string): Promise<StoredNegotiation | null> {
    return (await negotiations()).findOne({ listingId, phone });
  },

  /** Saves a move only if nothing changed since `negotiation` was read (two devices of one buyer). False when it did. */
  async save(negotiation: StoredNegotiation, state: NegotiationState, outcome: NegotiationOutcome | null): Promise<boolean> {
    const { matchedCount } = await (await negotiations()).updateOne(unchanged(negotiation), { $set: { state, outcome, updatedAt: new Date() } });
    return matchedCount === 1;
  },

  /** Starts over on the car's current terms with a full set of offers, unless something changed since `negotiation` was read. */
  async restart(negotiation: StoredNegotiation, { askingPrice, termsId }: StartingPrice): Promise<void> {
    const fresh = { state: startNegotiation(askingPrice), outcome: null, termsId: termsId ?? null, updatedAt: new Date() };
    await (await negotiations()).updateOne(unchanged(negotiation), { $set: fresh, $unset: { refusedTrades: '' } });
  },

  /** Ends a negotiation without a deal, dropping any price it had reached. */
  async close(negotiationId: ObjectId): Promise<void> {
    await (await negotiations()).updateOne({ _id: negotiationId }, { $set: { 'state.status': 'ended', outcome: null, updatedAt: new Date() } });
  },

  async countRefusedTrade(negotiationId: ObjectId): Promise<void> {
    await (await negotiations()).updateOne({ _id: negotiationId }, { $inc: { refusedTrades: 1 }, $set: { updatedAt: new Date() } });
  },

  /** Claims the negotiation for one deal. False when a deal was already sent (from this or another device). */
  async claimDeal(negotiationId: ObjectId, dealId: ObjectId): Promise<boolean> {
    const { modifiedCount } = await (await negotiations()).updateOne({ _id: negotiationId, dealId: null }, { $set: { dealId, updatedAt: new Date() } });
    return modifiedCount === 1;
  },

  async releaseDeal(negotiationId: ObjectId): Promise<void> {
    await (await negotiations()).updateOne({ _id: negotiationId }, { $set: { dealId: null, updatedAt: new Date() } });
  },

  async deleteForListing(listingId: ObjectId): Promise<void> {
    await (await negotiations()).deleteMany({ listingId });
  },

  async ensureIndexes(): Promise<void> {
    const collection = await negotiations();
    await Promise.all([
      collection.createIndex({ listingId: 1, phone: 1 }, { unique: true }),
      collection.createIndex({ updatedAt: 1 }, { expireAfterSeconds: NEGOTIATION_TTL_SECONDS }),
    ]);
  },
};
