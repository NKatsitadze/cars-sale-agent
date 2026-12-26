import { type ObjectId, type WithId } from 'mongodb';

import { type StoredConversation } from '@/features/chat/types/chat';
import { type StoredListing } from '@/features/listings/types/listing';
import { type DealKind } from '@/features/negotiation/types/negotiation-record';

/**
 * - `sent`: waiting for the seller (expires after 48 h). `in-progress`: the seller is talking to this buyer.
 * - `declined`, `expired`, `sold` (to this buyer), `fell-through` (in progress, then didn't happen).
 * - `closed`: the car was sold or taken off sale while this deal was still open.
 */
export type DealStatus = 'sent' | 'in-progress' | 'declined' | 'expired' | 'sold' | 'fell-through' | 'closed';

/** `telegramChatId` is null for a buyer verified by SMS: they follow their deal on the car's page. */
export type DealBuyer = { name: string; phone: string; telegramChatId: number | null };

/** What a buyer offered in a trade: an item, what they say it is worth (missing on older deals), and cash in at most one direction. */
export type TradeOffer = { item: string; itemValue?: number; cashFromBuyer: number; cashFromSeller: number };

/** A deal or offer sent to the seller: a snapshot of what was agreed, so later listing edits don't change it. */
export type DealDocument = {
  listingId: ObjectId;
  sellerId: ObjectId;
  negotiationId: ObjectId;
  conversationId: ObjectId;
  kind: DealKind;
  /** The agreed or offered price; for a trade, the cash the buyer adds. */
  price: number;
  askingPrice: number;
  currency: string;
  trade: TradeOffer | null;
  /** The flaws the buyer accepted, in words with their location. */
  acceptedFlaws: string[];
  viewingTime: string;
  buyer: DealBuyer;
  status: DealStatus;
  /** The seller's Telegram message for this deal, edited when it expires. */
  sellerMessageId: number | null;
  createdAt: Date;
  updatedAt: Date;
  expiresAt: Date;
  /** When the deal reached a final status; the record (with the buyer's phone) is deleted 30 days later. */
  closedAt: Date | null;
};

export type StoredDeal = WithId<DealDocument>;

/** Seller-facing deal (dashboard): the buyer's verified phone is the seller's to call. */
export type Deal = Pick<DealDocument, 'kind' | 'price' | 'currency' | 'trade' | 'viewingTime' | 'status' | 'buyer'> & {
  id: string;
  createdAt: string;
};

/** What a seller's button tap or the hourly check does to a deal. */
export type DealDecision = 'decline' | 'progress' | 'sold' | 'fell-through';

/** What a seller sees after tapping: the deal's status now, and whether this tap changed it. */
export type DecideDealResult = { status: DealStatus; changed: boolean };

/** What the buyer is told about their deal, in Telegram and on the car's page. */
export type BuyerNotice = Extract<DealStatus, 'in-progress' | 'declined' | 'expired' | 'closed'>;

export type SendDealServiceParams = {
  listing: StoredListing;
  conversation: StoredConversation;
  kind: DealKind;
  price: number;
  viewingTime: string;
  trade: TradeOffer | null;
};

/** `refused`: below the seller's minimum. `not_for_sale`: paused, sold or deleted since the buyer's message. */
export type SendDealResult = { result: 'sent' | 'already_sent' | 'not_sent' | 'refused' | 'not_for_sale' };

export type DecideDealServiceParams = { dealId: string; decision: DealDecision; sellerChatId: number };

export type NotifyBuyerServiceParams = { deal: StoredDeal; notice: BuyerNotice; carTitle: string };

export type CloseOpenDealsServiceParams = { listingId: ObjectId; exceptDealId?: ObjectId; carTitle: string };

export type ListDealsServiceParams = { sellerId: string; listingId: string };
