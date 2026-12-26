import { type TradeOffer } from '@/features/deals/types/deal';
import { type DealKind } from '@/features/negotiation/types/negotiation-record';
import { type TelegramUpdate } from '@/features/telegram/validations/update';

/** Why a Telegram deep link was created: a seller signing in, or a buyer verifying their phone before an offer. */
export type TelegramLinkPurpose = 'seller-sign-in' | 'buyer-phone';

/** `awaiting-contact`: the buyer opened the bot and was asked to share their phone number. */
export type TelegramLinkStatus = 'pending' | 'awaiting-contact' | 'confirmed';

/** A one-time deep-link token's state, kept in Redis for a few minutes. */
export type TelegramLink = {
  purpose: TelegramLinkPurpose;
  status: TelegramLinkStatus;
  createdAt: number;
  telegramUserId?: number;
  chatId?: number;
  firstName?: string;
  /** The buyer's own verified number, in +international format. */
  phone?: string;
};

export type CreateTelegramLinkResponse = { token: string; url: string; expiresInSeconds: number };

/** `expired`: the token is unknown or its 10 minutes are up. */
export type TelegramLinkStatusResponse = { status: TelegramLinkStatus | 'expired' };

export type TelegramUpdateResult = { handled: boolean };

/** What the seller sees in a deal message. */
export type DealMessageInput = {
  dealId: string;
  /** A price agreed subject to the viewing, or an offer for the seller to decide on. */
  kind: DealKind;
  carTitle: string;
  buyerName: string;
  buyerPhone: string;
  price: number;
  askingPrice: number;
  currency: string;
  acceptedFlaws: string[];
  viewingTime: string;
  /** Set for a trade offer: what the buyer offers instead of (part of) the price. */
  trade: TradeOffer | null;
  /** This buyer started before the seller changed the price or minimum, and kept the earlier ones. */
  earlierTerms: boolean;
};

/** decline / progress on a new deal; sold / fell-through once it is in progress. */
export type DealChoice = 'decline' | 'progress' | 'sold' | 'fell-through';

export type DealStage = 'new' | 'in-progress';

export type DealCallback = { dealId: string; choice: DealChoice };

/** keep: still for sale. pause / resume / sold change the car's status. */
export type ListingChoice = 'keep' | 'pause' | 'sold' | 'resume';

/** check-in: "still for sale?"; paused: only Resume. */
export type ListingButtonsStage = 'check-in' | 'paused';

export type ListingCallback = { listingId: string; choice: ListingChoice };

export type HandleButtonServiceParams = HandleDealButtonServiceParams;

export type CreateLinkServiceParams = { purpose: TelegramLinkPurpose; ip: string };

export type GetLinkStatusServiceParams = { token: string };

export type ConsumeSellerLinkServiceParams = { token: string };

export type ConsumeBuyerLinkServiceParams = { token: string };

/** A buyer who shared their own phone number in the bot. */
export type TelegramBuyerIdentity = { telegramUserId: number; chatId: number; firstName: string; phone: string };

/** Who confirmed a seller sign-in link in Telegram. */
export type TelegramSellerIdentity = { telegramUserId: number; chatId: number; firstName: string };

export type HandleUpdateServiceParams = { update: TelegramUpdate };

export type HandleStartServiceParams = { chatId: number; from: { id: number; firstName: string }; text: string };

export type HandleContactServiceParams = { chatId: number; fromId: number; contact: { phoneNumber: string; userId?: number } };

export type HandleDealButtonServiceParams = {
  callbackQueryId: string;
  data?: string;
  message?: { chatId: number; messageId: number; text: string };
};

export type SendDealMessageServiceParams = { chatId: number; deal: DealMessageInput };
