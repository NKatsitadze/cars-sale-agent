import { type MessageParam } from '@anthropic-ai/sdk/resources/messages';
import { type ObjectId, type WithId } from 'mongodb';

import { type DealStatus } from '@/features/deals/types/deal';
import { type StoredListing } from '@/features/listings/types/listing';

/** How the buyer proved the phone number is theirs. */
export type VerifiedBy = 'telegram' | 'sms';

/**
 * A buyer with a verified phone number (+995…). Telegram ids are set only for a Telegram check; an SMS-verified buyer
 * hears about their deal on the car's page (and from the seller's call), not in Telegram.
 */
export type ChatBuyer = {
  name: string;
  phone: string;
  verifiedBy: VerifiedBy;
  telegramUserId: number | null;
  telegramChatId: number | null;
  verifiedAt: Date;
};

export type ConversationStatus = 'open' | 'ended';

/** Why the agent ended a chat. */
export type EndReason = 'abusive' | 'scam' | 'spam';

/** One buyer device's chat about one car. Deleted 30 days after the last message. */
export type ConversationDocument = {
  listingId: ObjectId;
  deviceId: string;
  /** The facts the agent answers from. Replaced only when the seller edits the car, together with a note in the history that says so. */
  factSheet: string;
  /** Exactly what the model saw, in order. Append-only: earlier turns are never edited. */
  messages: MessageParam[];
  buyerMessages: number;
  buyer: ChatBuyer | null;
  verificationRequested: boolean;
  /** The deal sent from this chat, kept in step with what the seller decides. */
  dealStatus: DealStatus | null;
  status: ConversationStatus;
  endReason: EndReason | null;
  createdAt: Date;
  lastActivityAt: Date;
};

export type StoredConversation = WithId<ConversationDocument>;

/** A chat bubble: only the buyer's words and the agent's replies, never tool calls or notes. */
export type ChatMessage = { role: 'buyer' | 'agent'; text: string };

/** What the buyer's page shows. */
export type ChatView = {
  messages: ChatMessage[];
  verified: boolean;
  verificationRequested: boolean;
  dealStatus: DealStatus | null;
  ended: boolean;
};

export type ChatResponse = { chat: ChatView };

/** What one tool call does, as the agent reads it. Prices in it are the only seller prices the agent may say. */
export type AgentToolOutput = Record<string, string | number | boolean>;

/** Everything a tool may use: the car (with its seller id, for the deal) and this chat up to the buyer's latest message. Never the floor. */
export type AgentToolContext = { listing: StoredListing; conversation: StoredConversation };

export type AgentToolServiceParams<Input> = AgentToolContext & { input: Input };

export type RunAgentToolServiceParams = AgentToolContext & { name: string; input: unknown };

/** What an edit changed in a fact sheet, as the agent reads it. */
export type ListingChanges = { note: string; flawsChanged: boolean };

/** The seller edited the car during the chat: the new fact sheet, and what changed in it. */
export type ListingUpdate = ListingChanges & { factSheet: string };

export type RefreshFactsServiceParams = AgentToolContext;

export type AgentTurnServiceParams = AgentToolContext & { text: string; now: Date; update: ListingUpdate | null };

export type SendChatMessageServiceParams = { slug: string; deviceId: string; ip: string; text: string };

export type GetChatServiceParams = { slug: string; deviceId: string | undefined };

export type VerifyBuyerServiceParams = { slug: string; deviceId: string | undefined; token: string };

export type SendSmsCodeServiceParams = { slug: string; deviceId: string | undefined; ip: string; phone: string };

export type VerifySmsCodeServiceParams = { slug: string; deviceId: string | undefined; code: string };

/** A code waiting in Redis: never the code itself, only its keyed hash. */
export type SmsCodeRecord = { phone: string; hash: string; attempts: number; expiresAt: number };

export type SmsCodeSentResponse = { phone: string; expiresInSeconds: number };

/** Client-side state of the chat panel. */
export type VerificationStep = 'idle' | 'waiting' | 'verifying' | 'expired';

export type ChatState = ChatView & {
  /** The car this panel is about; set when the buyer page opens. */
  slug: string;
  carName: string;
  /** Sold or paused: the page shows the car but takes no messages. */
  closed: boolean;
  /** Whether SMS codes can be sent here (an API key, or development). */
  smsEnabled: boolean;
  loaded: boolean;
  sending: boolean;
  verificationStep: VerificationStep;
  verificationLink: { token: string; url: string } | null;
  /** What the buyer is typing; shared so a suggested question can fill the box from outside it. */
  draft: string;
};

export type ChatStore = ChatState & {
  open: (car: { slug: string; carName: string; closed: boolean; smsEnabled: boolean }) => void;
  setChat: (chat: ChatView) => void;
  addBuyerMessage: (text: string) => void;
  setSending: (sending: boolean) => void;
  setVerification: (step: VerificationStep, link?: { token: string; url: string } | null) => void;
  setDraft: (draft: string) => void;
};
